/** Exercise launch argument resolution from an isolated plugin installation. */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import test from "node:test";
import { pluginFixture } from "./helpers/plugin-fixture.mjs";

function runner(t) {
  const cwd = pluginFixture(t);
  const entry = path.join(cwd, "references/worker-models/resolve.mjs");
  return (agent, input, ...args) =>
    spawnSync(process.execPath, [entry, "--agent", agent, ...args], {
      cwd,
      encoding: "utf8",
      input,
    });
}

function catalog(agent, id, ...efforts) {
  return JSON.stringify({
    ok: true,
    result: {
      agent,
      origin: "probe",
      models: [{ id, efforts: efforts.map((value) => ({ value })) }],
    },
  });
}

function result(run) {
  assert.equal(run.status, 0, run.stderr);
  return JSON.parse(run.stdout);
}

test("installed resolver returns all nine task presets", (t) => {
  const run = runner(t);
  const cases = [
    ["codex", "planning", "gpt-6.2-astra", "medium"],
    ["codex", "implementation", "gpt-6.2-sol", "medium"],
    ["codex", "routine", "gpt-6.1-terra", "medium"],
    ["claude", "planning", "claude-opus-5-5", "medium"],
    ["claude", "implementation", "claude-sonnet-5-5", "medium"],
    ["claude", "routine", "claude-haiku-5-5", "medium"],
    ["antigravity", "planning", "gemini-4-neon", "medium"],
    ["antigravity", "implementation", "gemini-4-carbon", "medium"],
    ["antigravity", "routine", "gemini-4-hydrogen", "medium"],
  ];
  for (const [agent, task, model, effort] of cases) {
    assert.deepEqual(
      result(run(agent, catalog(agent, model, effort), "--task", task)),
      {
        source: "preset",
        args: ["--model", model, "--effort", effort],
        origin: "probe",
      },
    );
  }
});

test("explicit model, effort and pair preserve the requested values", (t) => {
  const run = runner(t);
  const call = (model, ...args) =>
    result(
      run(
        "codex",
        catalog("codex", model, "low"),
        "--task",
        "implementation",
        ...args,
      ),
    );
  assert.deepEqual(call("custom", "--model", "custom").args, [
    "--model",
    "custom",
  ]);
  assert.deepEqual(
    call("custom", "--model", "custom", "--effort", "low").args,
    ["--model", "custom", "--effort", "low"],
  );
  assert.deepEqual(call("gpt-6.2-sol", "--effort", "low").args, [
    "--model",
    "gpt-6.2-sol",
    "--effort",
    "low",
  ]);
  const input = catalog("codex", "custom", "medium", "high");
  assert.deepEqual(result(run("codex", input, "--model", "custom")).args, [
    "--model",
    "custom",
    "--effort",
    "medium",
  ]);
  assert.deepEqual(
    result(run("codex", input, "--model", "custom", "--effort", "high")).args,
    ["--model", "custom", "--effort", "high"],
  );
});

test("automatic failure falls back and explicit failure stops before launch", (t) => {
  const run = runner(t);
  for (const input of [
    "",
    "{",
    '{"ok":false}',
    catalog("claude", "gpt-6.2-sol", "high"),
  ]) {
    const fallback = result(run("codex", input, "--task", "implementation"));
    assert.deepEqual(fallback.args, []);
    assert.match(fallback.reason, /verification unavailable/);
    const rejected = run("codex", input, "--model", "gpt-6.2-sol");
    assert.equal(rejected.status, 1);
    assert.equal(rejected.stdout, "");
    assert.match(rejected.stderr, /verification unavailable/);
  }
  const input = catalog("codex", "gpt-6.2-sol", "low");
  const fallback = result(run("codex", input, "--task", "implementation"));
  assert.deepEqual(fallback.args, ["--model", "gpt-6.2-sol"]);
  assert.match(fallback.reason, /Effort medium/);
  assert.match(
    result(run("codex", input, "--task", "planning")).reason,
    /Model gpt-6.2-astra/,
  );
  for (const [args, pattern] of [
    [["--model", "missing"], /Model missing/],
    [["--model", "gpt-6.2-sol", "--effort", "high"], /Effort high/],
    [["--task", "typo"], /Unknown task/],
  ]) {
    const rejected = run("codex", input, ...args);
    assert.equal(rejected.status, 1);
    assert.equal(rejected.stdout, "");
    assert.match(rejected.stderr, pattern);
  }
});

test("unclassified launches retain host defaults except for the verified local Codex policy", (t) => {
  const run = runner(t);
  const input = catalog("codex", "gpt-6.2-sol", "medium");
  assert.deepEqual(result(run("codex", input)).args, []);
  assert.deepEqual(result(run("codex", input, "--local-mac-codex")).args, [
    "--model",
    "gpt-6.2-sol",
    "--effort",
    "medium",
  ]);
  assert.deepEqual(result(run("claude", "", "--local-mac-codex")).args, []);
  assert.deepEqual(result(run("other", "", "--task", "routine")).args, []);
  const rejected = run("antigravity", "", "--effort", "high");
  assert.equal(rejected.status, 1);
  assert.match(rejected.stderr, /requires --model/);
});
