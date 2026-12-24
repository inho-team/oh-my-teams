/** Verifies that repository attributes keep LF checkouts when Git prefers CRLF. */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { temporaryDirectory } from "./helpers/plugin-fixture.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("repository attributes keep text files LF when Git is set to autocrlf", (t) => {
  const repository = temporaryDirectory(t);
  const env = { ...process.env, GIT_CONFIG_NOSYSTEM: "1" };
  env.GIT_CONFIG_GLOBAL = path.join(repository, "absent.gitconfig");
  for (const name of ["GIT_CONFIG", "GIT_DIR", "GIT_WORK_TREE"])
    delete env[name];
  function git(...args) {
    const result = spawnSync("git", ["-c", "core.autocrlf=true", ...args], {
      cwd: repository,
      env,
      encoding: "utf8",
      timeout: 10000,
      windowsHide: true,
    });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stderr);
  }
  fs.copyFileSync(
    path.join(root, ".gitattributes"),
    path.join(repository, ".gitattributes"),
  );
  const files = [
    "a.yaml",
    "a.yml",
    "a.mjs",
    "a.js",
    "a.md",
    "a.json",
    "LICENSE",
  ];
  for (const file of files)
    fs.writeFileSync(path.join(repository, file), "first\nsecond\n");
  const binary = Buffer.from([0, 13, 10, 0, 10]);
  fs.writeFileSync(path.join(repository, "image.png"), binary);
  git("init", "--quiet");
  git("add", ".");
  for (const file of [...files, "image.png"])
    fs.rmSync(path.join(repository, file));
  git("checkout-index", "--all", "--force");
  for (const file of files)
    assert.equal(
      fs.readFileSync(path.join(repository, file), "utf8"),
      "first\nsecond\n",
      file,
    );
  assert.deepEqual(fs.readFileSync(path.join(repository, "image.png")), binary);
});
