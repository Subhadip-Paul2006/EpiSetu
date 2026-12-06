import type { ManualEntry } from "../medication/domain.js";
import type { DocumentImage } from "./intake.js";
import { syntheticId } from "../security/protected-synthetic.js";

export const fields = [
  "name", "strength", "dose", "frequency", "timing", "route", "food", "duration", "additional", "prescriptionDate",
] as const satisfies readonly (keyof ManualEntry | "prescriptionDate")[];
export type Field = typeof fields[number];
export const requiredFields = ["name", "strength", "dose", "frequency", "timing"] as const;

export interface Region {
  id: string;
  page: 0;
  text: string;
  bounds: readonly [number, number, number, number];
  confidence?: number;
  uncertain?: boolean;
}
export interface OcrResult {
  documentId: string;
  pagesProcessed: 1;
  language: "en" | "hi" | "bn" | "mixed";
  status: "complete" | "partial" | "error";
  regions: readonly Region[];
}
interface LocalAdapter {
  readonly mode: "synthetic-local";
  readonly version: string;
}
export interface OcrProvider extends LocalAdapter {
  extract(image: DocumentImage): Promise<OcrResult>;
}
export interface RegionText {
  id: string;
  text: string;
}
export interface FieldEvidence {
  region: string;
  start: number;
  value: string;
}
export type Extraction = Partial<Record<Field, FieldEvidence>>;
export interface ExtractionProvider extends LocalAdapter {
  extract(evidence: readonly RegionText[]): Promise<unknown>;
}
export interface VerificationProvider extends LocalAdapter {
  verify(evidence: readonly RegionText[], draft: Readonly<Extraction>): Promise<unknown>;
}

export function validateOcr(result: OcrResult, image: DocumentImage): OcrResult | null {
  if (result.documentId !== image.id || result.pagesProcessed !== 1 ||
      !["en", "hi", "bn", "mixed"].includes(result.language) ||
      !["complete", "partial"].includes(result.status) || !Array.isArray(result.regions) ||
      !result.regions.length || result.regions.length > 40) return null;
  const ids = new Set<string>();
  const regions: Region[] = [];
  for (const row of result.regions) {
    if (!syntheticId(row.id) || ids.has(row.id) || row.page !== 0 ||
        typeof row.text !== "string" || !row.text.trim() || row.text.length > 500 || /[\u0000\uD800-\uDFFF]/u.test(row.text) ||
        !Array.isArray(row.bounds) || row.bounds.length !== 4 ||
        !row.bounds.every(Number.isSafeInteger) ||
        (row.uncertain !== undefined && typeof row.uncertain !== "boolean") ||
        (row.confidence !== undefined && (!Number.isFinite(row.confidence) || row.confidence < 0 || row.confidence > 1))) return null;
    const [x, y, width, height] = row.bounds;
    if (x < 0 || y < 0 || width < 1 || height < 1 || x + width > image.width || y + height > image.height) return null;
    ids.add(row.id);
    regions.push({ id: row.id, page: 0, text: row.text, bounds: [x, y, width, height],
      ...(row.confidence === undefined ? {} : { confidence: row.confidence }),
      ...(row.uncertain === undefined ? {} : { uncertain: row.uncertain }) });
  }
  return { documentId: image.id, pagesProcessed: 1, language: result.language, status: result.status, regions };
}

export function validateExtraction(input: unknown, regions: readonly RegionText[]) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const values: Extraction = {};
  const unsupported: Field[] = [];
  for (const [key, item] of Object.entries(input)) {
    if (!fields.some(field => field === key) || !item || typeof item !== "object" ||
        !syntheticId(item.region) || !Number.isSafeInteger(item.start) || item.start < 0 ||
        typeof item.value !== "string" || !item.value.trim() || item.value.length > 500) return null;
    const field = key as Field;
    const source = regions.find(region => region.id === item.region);
    if (source?.text.slice(item.start, item.start + item.value.length) !== item.value) {
      unsupported.push(field);
      continue;
    }
    values[field] = { region: item.region, start: item.start, value: item.value };
  }
  return { values, unsupported };
}

// The fixture is bound to exact canonical image pixels, not an upload name or request ID.
export function fixtureOcr(image: Omit<DocumentImage, "id" | "classification">, result: Omit<OcrResult, "documentId">): OcrProvider {
  const { width, height, pixels } = image;
  const expected = pixels.slice();
  return { mode: "synthetic-local", version: "fixture-ocr-v1", async extract(input) {
    if (input.width === width && input.height === height && input.pixels.length === expected.length &&
        input.pixels.every((value, i) => value === expected[i])) return { ...result, documentId: input.id };
    return { documentId: input.id, pagesProcessed: 1, status: "error", language: "en", regions: [] };
  } };
}

export const fixtureExtraction: ExtractionProvider = {
  mode: "synthetic-local", version: "fixture-labeled-extract-v1",
  async extract(regions) {
    const result: Extraction = {};
    for (const field of fields) {
      const prefix = field + ": ";
      const region = regions.find(row => row.text.startsWith(prefix) && row.text.slice(prefix.length).trim());
      if (region) result[field] = { region: region.id, start: prefix.length, value: region.text.slice(prefix.length) };
    }
    return result;
  },
};

export const fixtureVerification: VerificationProvider = {
  mode: "synthetic-local", version: "fixture-independent-verification-v1",
  async verify(regions, draft) {
    return fields.filter(field => {
      const matches = regions.filter(row => row.text.startsWith(field + ": "));
      const claim = draft[field];
      return matches.length > 1 || (matches.length === 1 &&
        (!claim || matches[0]?.id !== claim.region || matches[0].text !== field + ": " + claim.value)) ||
        (matches.length === 0 && claim !== undefined);
    });
  },
};

