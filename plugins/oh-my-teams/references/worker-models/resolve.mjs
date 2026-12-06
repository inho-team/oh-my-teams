/** Resolve model launch arguments from the selected Orca agent's catalog. */
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";

const presets = {
  codex: {
    planning: ["gpt-6.2-astra", "medium"],
    implementation: ["gpt-6.2-sol", "high"],
    routine: ["gpt-6.1-terra", "medium"],
  },
  claude: {
    planning: ["claude-opus-5-5", "medium"],
    implementation: ["claude-sonnet-5-5", "high"],
    routine: ["claude-haiku-5-5", "medium"],
  },
  antigravity: {
    planning: ["gemini-4-neon", "medium"],
    implementation: ["gemini-4-carbon", "high"],
    routine: ["gemini-4-hydrogen", "medium"],
  },
};

function readCatalog(agent) {
  try {
    const { ok, result } = JSON.parse(readFileSync(0, "utf8"));
    if (
      ok === true &&
      result?.agent === agent &&
      Array.isArray(result.models)
    ) {
      return result;
    }
  } catch {
    // Empty or malformed input means that catalog verification is unavailable.
  }
  return undefined;
}

function resolveSelection(options) {
  const { agent, task, model, effort } = options;
  for (const value of [agent, model, effort]) {
    if (value !== undefined && (!value.trim() || value.startsWith("-"))) {
      throw new Error("Expected nonempty agent, model and effort values");
    }
  }
  if (!agent) throw new Error("--agent is required");
  if (
    !["planning", "implementation", "routine", "unclassified"].includes(task)
  ) {
    throw new Error("Unknown task type");
  }

  let preset = Object.hasOwn(presets, agent) ? presets[agent][task] : undefined;
  if (
    agent === "codex" &&
    task === "unclassified" &&
    options["local-mac-codex"]
  ) {
    preset = ["gpt-6.2-sol", "low"];
  }
  const explicit = model !== undefined || effort !== undefined;
  const selectedModel = model ?? preset?.[0];
  const selectedEffort =
    effort ?? (model === undefined ? preset?.[1] : undefined);
  if (!selectedModel) {
    if (explicit)
      throw new Error("--effort requires --model when no task model applies");
    return { source: "host", args: [], reason: "No task model applies" };
  }

  const catalog = readCatalog(agent);
  const entry = catalog?.models.find(
    (candidate) => candidate?.id === selectedModel,
  );
  let reason;
  if (!catalog) reason = "Orca catalog verification unavailable for " + agent;
  else if (!entry)
    reason = `Model ${selectedModel} is unavailable for ${agent}`;
  else if (
    selectedEffort &&
    !entry.efforts?.some?.((item) => item?.value === selectedEffort)
  ) {
    reason = `Effort ${selectedEffort} is unavailable for ${selectedModel}`;
  }
  if (reason) {
    if (explicit) throw new Error(reason);
    return { source: "host", args: [], reason, origin: catalog?.origin };
  }

  const args = ["--model", selectedModel];
  if (selectedEffort) args.push("--effort", selectedEffort);
  return {
    source: explicit ? "explicit" : "preset",
    args,
    origin: catalog.origin,
  };
}

try {
  const { values } = parseArgs({
    options: {
      agent: { type: "string" },
      task: { type: "string", default: "unclassified" },
      model: { type: "string" },
      effort: { type: "string" },
      "local-mac-codex": { type: "boolean" },
    },
  });
  process.stdout.write(`${JSON.stringify(resolveSelection(values))}\n`);
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
