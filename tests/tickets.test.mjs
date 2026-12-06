/** Exercises the installed ticket CLI against two linked Git checkouts. */
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

test("the installed ticket CLI shares tickets and enforces relationships", (t) => {
  const root = mkdtempSync(join(tmpdir(), "omt-tickets-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const plugin = join(root, "installed");
  const checkout = join(root, "linked");
  const repo = join(root, "repo");
  cpSync(
    fileURLToPath(new URL("../plugins/oh-my-teams/", import.meta.url)),
    plugin,
    { recursive: true },
  );

  const cli = join(plugin, "bin", "tickets.mjs");
  const run = (cwd, ...args) =>
    spawnSync(process.execPath, [cli, ...args], { cwd, encoding: "utf8" });
  const json = (cwd, ...args) => {
    const result = run(cwd, ...args);
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
  };
  assert.match(run(root, "--help").stdout, /Usage:/);

  execFileSync("git", ["init", repo], { cwd: root, stdio: "pipe" });
  const git = (...args) =>
    execFileSync("git", args, {
      cwd: repo,
      encoding: "utf8",
      stdio: "pipe",
    }).trim();
  writeFileSync(join(repo, "notes.md"), "notes");
  git("add", "notes.md");
  git(
    "-c",
    "user.name=Test",
    "-c",
    "user.email=test@example.org",
    "-c",
    "commit.gpgsign=false",
    "commit",
    "-m",
    "Initial",
  );
  git("worktree", "add", "--detach", checkout);
  const common = git("rev-parse", "--path-format=absolute", "--git-common-dir");
  const dbPath = join(common, ".omt", "teams.sqlite");
  assert.match(run(repo, "--help").stdout, /Usage:/);
  assert.equal(existsSync(dbPath), false);

  const ticket = json(repo, "create", "Writer's ticket", "Kim", "session-a");
  assert.equal(ticket.author, "Kim");
  assert.equal(ticket.session_id, "session-a");
  assert.equal(new Date(ticket.created_at).toISOString(), ticket.created_at);
  assert.deepEqual(json(checkout, "list"), [ticket]);

  const comment = json(
    checkout,
    "comment",
    String(ticket.id),
    "A comment",
    "Lee",
    "session-b",
  );
  const sha = git("rev-parse", "HEAD");
  const file = json(
    checkout,
    "attach",
    "comment",
    String(comment.id),
    "notes.md",
    "Lee",
    "session-b",
    sha,
  );
  const direct = json(
    repo,
    "attach",
    "ticket",
    String(ticket.id),
    "/tmp/example",
    "Kim",
    "session-a",
  );
  assert.equal(file.commit_sha, sha);
  assert.equal(direct.commit_sha, null);
  assert.deepEqual(json(repo, "show", String(ticket.id)), {
    ...ticket,
    comments: [comment],
    files: [file, direct],
  });

  for (const args of [
    ["comment", "999", "Missing ticket", "Kim", "session-a"],
    ["attach", "ticket", "999", "notes.md", "Kim", "session-a"],
    ["attach", "comment", "999", "notes.md", "Kim", "session-a"],
  ]) {
    const result = run(checkout, ...args);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /FOREIGN KEY constraint failed/);
  }

  const db = new DatabaseSync(dbPath);
  try {
    const insert = db.prepare(`
      INSERT INTO files (ticket_id, comment_id, path, author, session_id, created_at)
      VALUES (?, ?, 'notes.md', 'Kim', 'session-a', '2026-12-06')
    `);
    assert.throws(
      () => insert.run(ticket.id, comment.id),
      /CHECK constraint failed/,
    );
    assert.throws(() => insert.run(null, null), /CHECK constraint failed/);
  } finally {
    db.close();
  }
});
