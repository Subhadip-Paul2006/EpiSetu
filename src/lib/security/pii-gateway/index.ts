export type Classification = "PUBLIC" | "INTERNAL" | "SENSITIVE_HEALTH" | "DIRECT_IDENTIFIER" | "SECRET" | "UNKNOWN";
export interface Finding {
  category: string;
  start: number;
  end: number;
  action: "redact" | "block" | "review";
}
export interface KnownIdentifiers {
  names?: readonly string[];
  addresses?: readonly string[];
  externalIds?: readonly string[];
  phonesAndEmails?: readonly string[];
}

const rules = [
  ["secret", /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g],
  ["secret", /\b(?:authorization\s*[:=]\s*[^\r\n]+|bearer\s+[\w.+/=-]+|[\w-]*(?:password|passwd|api[_-]?key|secret|token)\s*[:=]\s*[^\r\n,;]+|\d{5,16}:[A-Za-z0-9_-]{25,})/gi],
  ["email", /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.[\p{L}]{2,}/gu],
  ["telegram", /\b(?:telegram(?:\s+(?:user|chat))?\s+id|chat_id|user_id)\s*[:=]\s*-?\d{1,16}\b/gi],
  ["pan_like", /\b[A-Z]{5}\d{4}[A-Z]\b/gi],
  ["aadhaar_like", /(?<!\d)\d{4}[ -]?\d{4}[ -]?\d{4}(?!\d)/g],
  ["phone", /(?<![\w+])(?:\+[1-9](?:[ -]?[0-9]){7,14}|[6-9]\d{4}[ -]?\d{5})(?!\w)/g],
] as const;

export function inspectAndRedact(text: string, declared: Classification, known: KnownIdentifiers = {}) {
  const valid = typeof text === "string" && text.length <= 16000 && text.trim().length > 0;
  const findings: Finding[] = [];
  if (!valid) return { classification: "UNKNOWN" as const, findings, redactedText: "", complete: false };
  // Preserve UTF-16 offsets while recognising Devanagari and Bengali digits.
  const digits = text.replace(/[०-९০-৯]/g, (digit) =>
    String(digit.charCodeAt(0) - (digit <= "९" ? 0x966 : 0x9e6)));
  const scan = (category: string, pattern: RegExp, source: string, action: Finding["action"]) => {
    for (const match of source.matchAll(pattern)) {
      findings.push({ category, start: match.index, end: match.index + match[0].length, action });
    }
  };
  for (const [category, pattern] of rules) {
    if (category === "email" && !digits.includes("@")) continue;
    scan(category, pattern, digits, category === "secret" ? "block" : "redact");
  }
  let contextValid = known !== null && typeof known === "object";
  for (const key of ["names", "addresses", "externalIds", "phonesAndEmails"] as const) {
    const values = known?.[key];
    if (values === undefined) continue;
    if (!Array.isArray(values) || values.length > 64) { contextValid = false; continue; }
    for (const value of values) {
      if (typeof value !== "string" || !value.trim() || value.length > 256) { contextValid = false; continue; }
      const literal = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      scan("known_identifier", new RegExp(literal, "giu"), text, "redact");
    }
  }
  // Labels with unrecognised values are material uncertainty.
  scan("unresolved_identifier", /\b(?:address|passport|aadhaar|patient name)\s*:\s*[^\r\n]+/gi, text, "review");
  findings.sort((a, b) => a.start - b.start || b.end - a.end);
  let cursor = 0;
  let redactedText = "";
  for (const finding of findings) {
    if (finding.start >= cursor) redactedText += text.slice(cursor, finding.start) + "[REDACTED]";
    cursor = Math.max(cursor, finding.end);
  }
  redactedText += text.slice(cursor);
  const recognized = ["PUBLIC", "INTERNAL", "SENSITIVE_HEALTH", "DIRECT_IDENTIFIER", "SECRET"].includes(declared);
  const classification: Classification = declared === "SECRET" || findings.some(f => f.action === "block") ? "SECRET"
    : declared === "SENSITIVE_HEALTH" ? declared
    : findings.length || declared === "DIRECT_IDENTIFIER" ? "DIRECT_IDENTIFIER"
    : recognized ? declared : "UNKNOWN";
  const complete = contextValid && recognized && declared !== "DIRECT_IDENTIFIER" && declared !== "SECRET"
    && findings.every(f => f.action === "redact");
  return { classification, findings, redactedText: contextValid ? redactedText : "", complete };
}
