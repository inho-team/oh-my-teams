/**
 * Browser measurements adapted from figmatutor2/storyboard-to-screen
 * storyboard-to-screen/skills/prototype-spec-review/scripts/measure.js
 * at f88144d93347d9e0474e5bafda4b5e065a86cecc (MIT, see NOTICE.md).
 */

const attributes = ["data-screen", "data-state", "data-spec", "data-pending"];
const markers = attributes.map((attribute) => `[${attribute}]`).join(",");
const noteSelectors = ["[data-board-note]", "[data-hatch]"];

/**
 * Compare unique expected and observed marker values.
 * @param {Iterable<string>} expected Expected markers.
 * @param {Iterable<string>} actual Observed markers.
 * @returns {{missing: string[], extra: string[]}} Sorted differences.
 */
export function compareSets(expected, actual) {
  const left = new Set(expected);
  const right = new Set(actual);
  return {
    missing: [...left].filter((value) => !right.has(value)).sort(),
    extra: [...right].filter((value) => !left.has(value)).sort(),
  };
}

/**
 * Find hard-coded CSS values and variable references in a declaration.
 * @param {string} value Declaration value.
 * @returns {{colors: string[], pixels: string[], references: string[]}} Matches.
 */
export function detectLiterals(value) {
  const clean = value.replace(/url\(\s*(?:"[^"]*"|'[^']*'|[^)]*)\s*\)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/giu, "");
  return {
    colors: clean.match(/#[\da-f]{8}\b|#[\da-f]{6}\b|#[\da-f]{4}\b|#[\da-f]{3}\b|\b(?:rgba?|hsla?)\(/giu) ?? [],
    pixels: (clean.match(/(?<![\w-])[+-]?(?:\d+\.?\d*|\.\d+)px\b/giu) ?? [])
      .filter((length) => Number.parseFloat(length) !== 0),
    references: Array.from(clean.matchAll(/\bvar\(\s*(--[\w\p{L}\p{N}-]+)/gu), (match) => match[1]),
  };
}

function rulesFrom(sheet, unreadable, context) {
  try {
    return Array.from(sheet.cssRules);
  } catch {
    unreadable.push(context);
    return [];
  }
}

function collectStyles(document) {
  const declarations = [];
  const unreadable = [];
  function visit(rules, context, tokenSource) {
    for (const rule of rules) {
      if (rule.style) declarations.push({ style: rule.style, context, selector: rule.selectorText, tokenSource });
      if (rule.styleSheet) {
        visitSheet(rule.styleSheet);
      } else if (rule.cssRules) {
        visit(rule.cssRules, context, tokenSource);
      }
    }
  }
  function visitSheet(sheet) {
    const context = sheet.href ?? "embedded stylesheet";
    const tokenSource = /\/design\/tokens\.css(?:[?#]|$)/u.test(context);
    visit(rulesFrom(sheet, unreadable, context), context, tokenSource);
  }
  for (const sheet of document.styleSheets) visitSheet(sheet);
  for (const element of document.querySelectorAll("[style]")) {
    declarations.push({
      style: element.style,
      context: "style attribute",
      exempt: Boolean(element.closest(noteSelectors.join(","))),
    });
  }
  return { declarations, unreadable };
}

function fontsIn(value) {
  return value.split(",").map((part) => part.trim().replace(/^["']|["']$/gu, "").toLowerCase());
}

function scanStyles(declarations, fontFamilies) {
  const allowedFonts = new Set(fontFamilies.map((font) => font.toLowerCase()));
  const definitions = new Set(
    declarations.flatMap(({ style }) => Array.from(style)).filter((name) => name.startsWith("--")),
  );
  const findings = [];
  for (const { style, context, selector, tokenSource, exempt } of declarations) {
    const scopedNote = selector?.split(",").every((part) =>
      noteSelectors.some((marker) => part.trim().startsWith(marker)),
    );
    if (exempt || scopedNote) continue;
    for (const property of style) {
      if (property.startsWith("--page-")) continue;
      const value = style.getPropertyValue(property);
      const { colors, pixels, references } = detectLiterals(value);
      const family = property === "font" ? style.getPropertyValue("font-family") : value;
      const fonts = (property === "font-family" || property === "font") && family
        ? fontsIn(family.replace(/var\([^)]*\)/gu, "")).filter((font) => font && !/^(?:inherit|initial|unset|revert(?:-layer)?)$/u.test(font))
        : [];
      const unknownFonts = fonts.filter((font) => !allowedFonts.has(font));
      const undefinedReferences = references.filter((name) => !definitions.has(name));
      if ((!tokenSource && (colors.length || pixels.length)) || undefinedReferences.length || unknownFonts.length) {
        findings.push({
          context, selector, property, value,
          colors: tokenSource ? [] : colors,
          pixels: tokenSource ? [] : pixels,
          undefinedReferences, unknownFonts,
        });
      }
    }
  }
  return findings;
}

function visibleContent(element, view) {
  const range = element.ownerDocument.createRange();
  const lines = new Set();
  function read(node) {
    if (node.nodeType === 3) {
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) {
        if (node.textContent.trim()) lines.add(Math.round(rect.top * 10) / 10);
      }
      return node.textContent;
    }
    if (node.nodeType !== 1 || node.matches('[hidden],[aria-hidden="true"],script,style,template')) return "";
    const style = view.getComputedStyle(node);
    if (style.display === "none" || style.visibility !== "visible") return "";
    if (node.localName === "br") return "\n";
    return Array.from(node.childNodes, read).join("");
  }
  const text = read(element);
  return { text, lines: lines.size || null };
}

function measure(element, view) {
  const box = element.getBoundingClientRect();
  const style = view.getComputedStyle(element);
  const visible = element.getClientRects().length > 0 &&
    style.visibility === "visible" && !element.closest('[aria-hidden="true"],[hidden]');
  const round = (number) => Math.round(number * 10) / 10;
  const { text, lines } = visible ? visibleContent(element, view) : { text: null, lines: null };
  return {
    markers: Object.fromEntries(attributes.filter((key) => element.hasAttribute(key)).map((key) => [key, element.getAttribute(key)])),
    visible, text, x: round(box.x), y: round(box.y), width: round(box.width), height: round(box.height),
    margin: style.margin, padding: style.padding, fontFamily: style.fontFamily, fontSize: style.fontSize,
    lineHeight: style.lineHeight, fontWeight: style.fontWeight, letterSpacing: style.letterSpacing,
    color: style.color, background: style.backgroundColor, border: style.borderTop,
    radius: style.borderRadius, shadow: style.boxShadow,
    lines,
  };
}

/**
 * Measure marked DOM elements and inspect readable CSS declarations.
 * @param {Document} document Page document after rendering.
 * @param {{fontFamilies?: string[]}} [options] Font names allowed by DESIGN.md.
 * @returns {object} Serializable markers, measurements and CSS findings.
 */
export function auditPage(document, { fontFamilies = [] } = {}) {
  const elements = Array.from(document.querySelectorAll(markers));
  const sets = Object.fromEntries(attributes.map((key) => [
    key, [...new Set(elements.map((element) => element.getAttribute(key)).filter(Boolean))].sort(),
  ]));
  const { declarations, unreadable } = collectStyles(document);
  return {
    sets,
    elements: elements.map((element) => measure(element, document.defaultView)),
    css: { findings: scanStyles(declarations, fontFamilies), unreadable },
  };
}
