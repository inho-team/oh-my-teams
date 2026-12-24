/** Resolve model launch arguments from the selected Orca agent's catalog. */
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";

const presets = {
  codex: {
    planning: "gpt-6.2-astra",
    implementation: "gpt-6.2-sol",
    routine: "gpt-6.1-terra",
  },
  claude: {
    planning: "claude-opus-5-5",
    implementation: "claude-sonnet-5-5",
    routine: "claude-haiku-5-5",
  },
  antigravity: {
    planning: "gemini-4-neon",
    implementation: "gemini-4-carbon",
    routine: "gemini-4-hydrogen",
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
    preset = "gpt-6.2-sol";
  }
  const explicit = model !== undefined || effort !== undefined;
  const selectedModel = model ?? preset;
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
  else if (effort && !entry.efforts?.some?.((item) => item?.value === effort)) {
    reason = `Effort ${effort} is unavailable for ${selectedModel}`;
  }
  if (reason) {
    if (explicit) throw new Error(reason);
    return { source: "host", args: [], reason, origin: catalog?.origin };
  }

  const args = ["--model", selectedModel];
  const supportsMedium = entry.efforts?.some?.(
    (item) => item?.value === "medium",
  );
  const selectedEffort = effort ?? (supportsMedium ? "medium" : undefined);
  if (selectedEffort) args.push("--effort", selectedEffort);
  return {
    source: explicit ? "explicit" : "preset",
    args,
    origin: catalog.origin,
    ...(selectedEffort
      ? {}
      : { reason: `Effort medium is unavailable for ${selectedModel}` }),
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
