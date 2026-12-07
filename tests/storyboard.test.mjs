/** Unit tests for the installed storyboard helpers. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { temporaryDirectory } from "./helpers/plugin-fixture.mjs";
import { writeTokensCss } from "../plugins/oh-my-teams/references/storyboard/tokens-css.mjs";
import {
  compareSets,
  detectLiterals,
} from "../plugins/oh-my-teams/references/storyboard/page-audit.js";

import { selectReference } from "../plugins/oh-my-teams/references/storyboard/select-reference.mjs";

test("OMD automatically takes the first ranked candidate and preserves its evidence", () => {
  const first = {
    id: "first",
    fingerprint: { category: "Consumer", tone_keywords: ["warm"] },
    quality: { status: "partial" },
  };
  const second = { ...first, id: "second", quality: { status: "verified_v2" } };
  assert.deepEqual(
    selectReference({ status: "ok", candidates: [first, second] }),
    {
      id: "first",
      reason: "Consumer · warm · partial",
      quality: "partial",
    },
  );
  assert.throws(
    () =>
      selectReference({ status: "needs_clarification", candidates: [first] }),
    /no ranked reference/,
  );
  assert.throws(
    () =>
      selectReference({
        status: "ok",
        candidates: [{ id: "missing" }, second],
      }),
    /lacks catalog evidence/,
  );
});

function fixture(t) {
  const root = temporaryDirectory(t);
  const design = path.join(root, "design");
  const system = path.join(root, ".omd", "system");
  fs.mkdirSync(design);
  fs.mkdirSync(system, { recursive: true });
  const document = "# DESIGN\nColor and typography\n";
  fs.writeFileSync(path.join(root, "DESIGN.md"), document);
  return { root, design, system, document };
}

test("graph writes provenance, scalar and object tokens, preserving aliases", (t) => {
  const { root, design, system, document } = fixture(t);
  const graph = JSON.stringify({
    foundations: {
      tokens: {
        "color/text": { $value: "#123456" },
        "alias ink": { $value: "{color/text}" },
        "type.body": { $value: { fontFamily: "system-ui", fontSize: "16px" } },
      },
    },
  });
  fs.writeFileSync(path.join(system, "graph.json"), graph);
  const css = fs.readFileSync(writeTokensCss(root, design, "graph"), "utf8");
  assert.ok(
    css.includes(
      `DESIGN.md sha256: ${createHash("sha256").update(document).digest("hex")}`,
    ),
  );
  assert.ok(
    css.includes(
      `graph.json sha256: ${createHash("sha256").update(graph).digest("hex")}`,
    ),
  );
  assert.match(css, /--color-text: #123456;/);
  assert.match(css, /--alias-ink: var\(--color-text\);/);
  assert.match(css, /--type-body-fontFamily: system-ui;/);
  assert.match(css, /--type-body-fontSize: 16px;/);
});

test("graph rejects empty tokens, collisions, and broken aliases without clobbering output", (t) => {
  const { root, design, system } = fixture(t);
  const output = path.join(design, "tokens.css");
  fs.writeFileSync(output, "previous CSS");
  const cases = [
    [{}, /No tokens found/],
    [
      { "color.text": { $value: "#000" }, "color/text": { $value: "#fff" } },
      /name collision/,
    ],
    [{ missing: { $value: "{other}" } }, /Unknown token alias/],
    [{ a: { $value: "{b}" }, b: { $value: "{a}" } }, /Cyclic token alias/],
    [{ invalid: { $value: [] } }, /Unsupported token value/],
  ];
  for (const [tokens, reason] of cases) {
    fs.writeFileSync(
      path.join(system, "graph.json"),
      JSON.stringify({ foundations: { tokens } }),
    );
    assert.throws(() => writeTokensCss(root, design, "graph"), reason);
    assert.equal(fs.readFileSync(output, "utf8"), "previous CSS");
  }
});

test("standalone reads explicit DESIGN.md line evidence and records its source hash", (t) => {
  const { root, design } = fixture(t);
  const sourcePath = path.join(design, "tokens.source.json");
  fs.writeFileSync(
    sourcePath,
    JSON.stringify({ tokens: { ink: { $value: "#000" } } }),
  );
  assert.throws(
    () => writeTokensCss(root, design, "standalone"),
    /invalid DESIGN.md line/,
  );
  fs.writeFileSync(
    sourcePath,
    JSON.stringify({ tokens: { ink: { $value: "#000", line: 2 } } }),
  );
  const css = fs.readFileSync(
    writeTokensCss(root, design, "standalone"),
    "utf8",
  );
  assert.match(css, /tokens\.source\.json sha256: [\da-f]{64}/);
  assert.match(css, /--ink: #000;/);
});

test("audit compares unique marker IDs and detects literals, including var fallbacks", () => {
  assert.deepEqual(compareSets(["11", "2", "11"], ["12", "2"]), {
    missing: ["11"],
    extra: ["12"],
  });
  assert.deepEqual(
    detectLiterals('var(--ink, #123) rgba(0,0,0,.5) -.5px url("x#fff-8px")'),
    {
      colors: ["#123", "rgba("],
      pixels: ["-.5px"],
      references: ["--ink"],
    },
  );
  assert.deepEqual(detectLiterals("0px 0.0px -0px").pixels, []);
});
