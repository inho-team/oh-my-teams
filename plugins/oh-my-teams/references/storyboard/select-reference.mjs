/** Select the exact first recommendation from the OMD init catalog query. */
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

/**
 * Return the recommendation to record in progress.md.
 * @param {object} query Report emitted by omd:init query-references.mjs.
 * @returns {{id: string, reason: string, quality: string}} First result and catalog evidence.
 */
export function selectReference(query) {
  const candidate = query?.candidates?.[0];
  if (
    query?.status !== "ok" ||
    !candidate ||
    typeof candidate.id !== "string" ||
    !candidate.id.trim()
  ) {
    throw new Error(
      "OMD returned no ranked reference for the project context.",
    );
  }
  const category = candidate.fingerprint?.category;
  const tones = candidate.fingerprint?.tone_keywords;
  const quality = candidate.quality?.status;
  if (!category || !Array.isArray(tones) || !quality) {
    throw new Error(
      `OMD recommendation lacks catalog evidence: ${candidate.id}`,
    );
  }
  const reason = [category, ...tones.slice(0, 2), quality].join(" · ");
  return { id: candidate.id, reason, quality };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    console.log(
      JSON.stringify(selectReference(JSON.parse(readFileSync(0, "utf8")))),
    );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
