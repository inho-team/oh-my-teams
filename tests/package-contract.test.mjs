/** Regression checks for the skill-only 3.x package boundary. */
import test from "node:test";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { synchronize } from "../scripts/metadata.mjs";
import { validatePlugin } from "../scripts/check-skills.mjs";
import { pluginFixture } from "./helpers/plugin-fixture.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const plugin = path.join(root, "plugins/oh-my-teams");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("the public plugin has no mandatory role runtime or bundled provider", () => {
  for (const directory of ["scripts", "schemas", "resources", "examples"]) {
    assert.equal(fs.existsSync(path.join(plugin, directory)), false, directory);
  }
  const skills = fs
    .readdirSync(path.join(plugin, "skills"))
    .filter((name) => !name.startsWith("."))
    .sort();
  assert.deepEqual(skills, ["omt-help", "omt-mode", "omt-setup"]);
  const pkg = JSON.parse(read("package.json"));
  assert.deepEqual(Object.keys(pkg.dependencies ?? {}), []);
});

test("plugin manifests follow the package version", () => {
  assert.deepEqual(synchronize(), { changed: [], mismatches: [] });
  const pkg = JSON.parse(read("package.json"));
  const claude = JSON.parse(
    read("plugins/oh-my-teams/.claude-plugin/plugin.json"),
  );
  const codex = JSON.parse(
    read("plugins/oh-my-teams/.codex-plugin/plugin.json"),
  );
  assert.equal(claude.version, pkg.version);
  assert.match(
    codex.version,
    new RegExp(`^${pkg.version.replaceAll(".", "\\.")}\\+codex\\.\\d{14}$`),
  );
});

test("each worktree keeps one accountable owner and specialist calls stay read-only", () => {
  const architecture = read("plugins/oh-my-teams/references/architecture.md");
  assert.match(architecture, /작업과 통합을 책임지는 소유 세션은 한 번에 하나/);
  assert.match(
    architecture,
    /호출만을 위해 워크트리나 터미널을 추가하지 않는다/,
  );
  assert.match(architecture, /다른 실행 ID로 고정된 커밋을 검토/);
  assert.match(
    architecture,
    /현재 세션이 서 있는 워크트리는 스스로 삭제하지 않는다/,
  );
});

test("the coordinator stays on the default branch and work splits at most twice", () => {
  const architecture = read("plugins/oh-my-teams/references/architecture.md");
  const kickoff = read("plugins/oh-my-teams/references/procedures/kickoff.md");
  assert.match(architecture, /사용자는 코디네이터와만 대화한다/);
  assert.match(
    architecture,
    /코디네이터의 워크트리에서는 다른 브랜치를 체크아웃하지 않는다/,
  );
  assert.match(architecture, /2차 브랜치에서는 하위 브랜치를 열지 않는다/);
  assert.match(
    architecture,
    /기본 브랜치에 병합하려면 사용자의 허가가 필요하다/,
  );
  assert.match(kickoff, /architecture\.md#코디네이터와-브랜치-단계/);
});
test("relayed approvals carry the user's words and can be refused", () => {
  const relay = read("plugins/oh-my-teams/references/approval-relay.md");
  assert.match(relay, /사용자의 말을 고치지 않고 그대로 옮긴다/);
  assert.match(relay, /사용자에게 직접 승인을 요청하지 않는다/);
  assert.match(relay, /호스트의 권한 확인을 대신하지 않는다/);
  for (const file of [
    "references/architecture.md",
    "references/result-reporting.md",
    "references/procedures/kickoff.md",
    "references/procedures/close.md",
  ])
    assert.match(read(`plugins/oh-my-teams/${file}`), /approval-relay\.md/);
});
test("every work type has a playbook that names its evidence and principles", () => {
  const base = "plugins/oh-my-teams/references/work-methods/";
  const index = read(`${base}README.md`);
  const principles = read(`${base}principles.md`);
  const types = [...index.matchAll(/^\| \[[^\]]+\]\(([a-z-]+\.md)\)/gm)];
  assert.equal(types.length, 5);
  for (const [, file] of types) {
    const related = read(base + file).match(/\*\*관련 원칙:\*\* (.+)\./)?.[1];
    assert.ok(related, `${file} names its principles`);
    for (const name of related.split(", "))
      assert.ok(principles.includes(`**${name}** (`), `${file}: ${name}`);
  }
  for (const skill of ["kickoff", "close"])
    assert.ok(
      read(`plugins/oh-my-teams/references/procedures/${skill}.md`).includes(
        "](../work-methods/README.md)",
      ),
    );
});
test("the main skill reaches every procedure and procedures are not host skills", () => {
  const mode = read("plugins/oh-my-teams/skills/omt-mode/SKILL.md");
  const procedures = fs.readdirSync(
    path.join(plugin, "references", "procedures"),
  );
  assert.equal(procedures.length, 10);
  for (const name of procedures) {
    assert.ok(mode.includes(`references/procedures/${name})`), name);
    assert.doesNotMatch(
      read(`plugins/oh-my-teams/references/procedures/${name}`),
      /^---/,
    );
  }
});
test("saved model settings reach the resolver as written", () => {
  const setup = read("plugins/oh-my-teams/skills/omt-setup/SKILL.md");
  const models = read("plugins/oh-my-teams/references/worker-models/README.md");
  const tasks = [...setup.matchAll(/^([a-z]+): </gm)].map(([, name]) => name);
  assert.deepEqual(tasks, ["planning", "implementation", "routine", "review"]);
  assert.match(models, /`review` 줄은[^\n]*`--task routine`/);
  assert.doesNotMatch(setup + models, /`default`/);
  const input = JSON.stringify({
    ok: true,
    result: {
      agent: "codex",
      models: [
        {
          id: "saved-model",
          efforts: [{ value: "medium" }, { value: "high" }],
        },
      ],
    },
  });
  const args = ["--model", "saved-model", "--effort", "high"];
  for (const task of ["planning", "implementation", "routine"]) {
    const result = spawnSync(
      process.execPath,
      [
        path.join(plugin, "references/worker-models/resolve.mjs"),
        ...["--agent", "codex", "--task", task, ...args],
      ],
      { encoding: "utf8", input },
    );
    assert.equal(result.status, 0, `${task}: ${result.stderr}`);
    assert.deepEqual(JSON.parse(result.stdout).args, args);
  }
});
test("an isolated installation has all documents needed by its skills", (t) => {
  const installed = pluginFixture(t);
  assert.deepEqual(validatePlugin(installed), {
    status: "passed",
    skills: 3,
    findings: [],
  });
});

test("validation rejects links to existing files outside the plugin", (t) => {
  const installed = pluginFixture(t);
  fs.writeFileSync(
    path.join(installed, "..", "outside.md"),
    "Repository-only document\n",
  );
  fs.appendFileSync(
    path.join(installed, "skills/omt-mode/SKILL.md"),
    "\n[External file](../../../outside.md)\n",
  );
  const report = validatePlugin(installed);
  assert.equal(report.status, "failed");
  assert.ok(
    report.findings.some((item) =>
      item.includes("link outside plugin ../../../outside.md"),
    ),
  );
});

test("validation follows bundled references and reports missing documents", (t) => {
  const installed = pluginFixture(t);
  fs.appendFileSync(
    path.join(installed, "references/architecture.md"),
    "\n[Missing reference](missing.md)\n",
  );
  const report = validatePlugin(installed);
  assert.equal(report.status, "failed");
  assert.ok(
    report.findings.some((item) => item.includes("broken link missing.md")),
  );
});

test("validation rejects links through directories outside the plugin", (t) => {
  const installed = pluginFixture(t);
  const outside = path.join(installed, "..", "external");
  fs.mkdirSync(outside);
  fs.writeFileSync(path.join(outside, "document.md"), "External document\n");
  fs.symlinkSync(
    outside,
    path.join(installed, "references/external"),
    "junction",
  );
  fs.appendFileSync(
    path.join(installed, "references/architecture.md"),
    "\n[External reference](external/document.md)\n",
  );
  const report = validatePlugin(installed);
  assert.equal(report.status, "failed");
  assert.ok(
    report.findings.some((item) =>
      item.includes("link outside plugin external/document.md"),
    ),
  );
});

test("Windows line endings preserve valid skill metadata", (t) => {
  const installed = pluginFixture(t);
  const skill = path.join(installed, "skills/omt-mode/SKILL.md");
  const source = fs.readFileSync(skill, "utf8").replaceAll("\r\n", "\n");
  fs.writeFileSync(skill, source.replaceAll("\n", "\r\n"));
  assert.equal(validatePlugin(installed).status, "passed");
});

test("the installed role compiler resolves each profile and rejects invalid ownership", (t) => {
  const installed = pluginFixture(t);
  const entry = path.join(installed, "references/roles/resolve.mjs");
  const run = (...args) =>
    spawnSync(process.execPath, [entry, ...args], {
      encoding: "utf8",
      cwd: installed,
    });
  const listed = run("--list");
  assert.equal(listed.status, 0, listed.stderr);
  const roles = Object.keys(JSON.parse(listed.stdout));
  assert.deepEqual(
    roles.sort(),
    [
      "advisor",
      "lawyer",
      "auditor",
      "code-reviewer",
      "unity-developer",
      "java-developer",
      "kotlin-developer",
      "swift-developer",
      "csharp-developer",
      "ui-designer",
      "ux-designer",
      "product-planner",
      "qa-engineer",
      "research-analyst",
      "academic-writer",
      "data-analyst",
      "python-developer",
      "go-developer",
      "tripo-designer",
      "map-designer",
      "game-designer",
      "technical-artist",
      "build-release-engineer",
    ].sort(),
  );
  const task = path.join(installed, "..", "request.txt");
  const assignment = path.join(installed, "..", "assignment.json");
  fs.writeFileSync(task, "Verify the acceptance criteria.");
  const source = "repo::/tmp/feature";
  const child = "repo::/tmp/qa";
  const assign = (target, paths) =>
    fs.writeFileSync(
      assignment,
      JSON.stringify({ source, target, paths, base: "a".repeat(40) }),
    );
  assign(source, []);
  for (const role of roles) {
    const result = run(role, "support", assignment, task);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(result.stdout.includes(JSON.parse(listed.stdout)[role].checks));
    assert.match(result.stdout, /Read-only/);
  }
  assert.match(
    run("constructor", "support", assignment, task).stderr,
    /Unknown role/,
  );
  assert.match(
    run("qa-engineer", "edit", assignment, task).stderr,
    /does not allow/,
  );
  assign(source, ["tests/qa.mjs"]);
  const sharedWorker = run("qa-engineer", "worker", assignment, task);
  assert.equal(sharedWorker.status, 0, sharedWorker.stderr);
  assert.match(sharedWorker.stdout, /Edit only owned paths/);
  assert.match(
    run("qa-engineer", "support", assignment, task).stderr,
    /no owned paths/,
  );
  assign("other::/tmp/qa", ["tests/qa.mjs"]);
  assert.match(
    run("qa-engineer", "worker", assignment, task).stderr,
    /same repository/,
  );
  assign(child, ["../outside"]);
  assert.match(
    run("qa-engineer", "worker", assignment, task).stderr,
    /relative owned paths/,
  );
  assign(child, ["tests/qa.mjs"]);
  for (const role of ["advisor", "lawyer", "auditor", "code-reviewer"]) {
    assert.match(
      run(role, "worker", assignment, task).stderr,
      /does not allow/,
    );
  }
  const worker = run("qa-engineer", "worker", assignment, task);
  assert.equal(worker.status, 0, worker.stderr);
  assert.ok(worker.stdout.includes("tests/qa.mjs"));
  assert.match(worker.stdout, /Verify the acceptance criteria/);
});
