/** Compile the installed role profile and assignment into a host task spec. */
import { readFileSync } from "node:fs";

const catalog = JSON.parse(
  readFileSync(new URL("./catalog.json", import.meta.url), "utf8"),
);
const sha = /^[a-f0-9]{40}$/;
const worktreeId = /^[^\s:]+::(?:\/|[A-Za-z]:[\\/]).+/;

try {
  const [role, mode, assignmentFile, taskFile] = process.argv.slice(2);
  if (role === "--list" && !mode) {
    process.stdout.write(`${JSON.stringify(catalog, null, 2)}\n`);
  } else {
    if (!Object.hasOwn(catalog, role)) throw new Error("Unknown role");
    const profile = catalog[role];
    if (!profile.modes.includes(mode))
      throw new Error("Role does not allow this mode");

    const { source, target, base, paths } = JSON.parse(
      readFileSync(assignmentFile, "utf8"),
    );
    if (
      ![source, target].every(
        (id) => typeof id === "string" && worktreeId.test(id),
      )
    ) {
      throw new Error("Expected full Orca worktree IDs");
    }
    if (typeof base !== "string" || !sha.test(base))
      throw new Error("Expected the full base SHA");
    if (!Array.isArray(paths))
      throw new Error("Expected an array of owned paths");

    if (mode === "support" && (source !== target || paths.length)) {
      throw new Error("Support requires the same worktree and no owned paths");
    }
    if (mode === "worker") {
      if (source.split("::")[0] !== target.split("::")[0]) {
        throw new Error("Worker requires a worktree in the same repository");
      }
      if (
        !paths.length ||
        paths.some(
          (path) =>
            typeof path !== "string" ||
            path
              .split("/")
              .some(
                (part) =>
                  !part ||
                  part === "." ||
                  part === ".." ||
                  /[:\\*?\[\]\r\n]/.test(part),
              ),
        )
      ) {
        throw new Error(
          "Worker requires explicit repository-relative owned paths",
        );
      }
    }

    const task = readFileSync(taskFile, "utf8");
    if (!task.trim()) throw new Error("Expected a nonempty task");
    const authority =
      mode === "support"
        ? "Read-only. Do not edit, commit, or delegate. Return findings to the worktree owner."
        : "Edit only owned paths in the target worktree. Verify the base before editing. Leave integration to the assigning owner.";
    const assignment = {
      role,
      mode,
      source,
      target,
      base,
      paths,
      profile,
      authority,
    };
    process.stdout.write(
      `OMT assignment\n${JSON.stringify(assignment, null, 2)}\n\nTask request\n${task}`,
    );
  }
} catch (error) {
  process.stderr.write(`OMT role assignment: ${error.message}\n`);
  process.exitCode = 1;
}
