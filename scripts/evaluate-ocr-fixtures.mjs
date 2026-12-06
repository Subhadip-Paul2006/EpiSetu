import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { inspectImage } from "../tgcloud/lib/prescription/intake.js";
import { fixtureOcr, fixtureExtraction, fixtureVerification } from "../tgcloud/lib/prescription/evidence.js";
import { createPrescriptionService } from "../tgcloud/lib/prescription/service.js";
import { SyntheticRevisionStore } from "../tgcloud/lib/security/synthetic-revisions.js";
import { SyntheticPatientStore } from "../tgcloud/lib/medication/domain.js";

const manifest = JSON.parse(readFileSync(new URL("../eval/ocr/manifest-v1.json", import.meta.url), "utf8"));

function renderLayout(sample) {
  const width = 64, height = 64, stride = width * 3;
  const bytes = new Uint8Array(54 + height * stride);
  const header = new DataView(bytes.buffer);
  bytes.set([66, 77]);
  for (const [offset, value] of [[2, bytes.length], [10, 54], [14, 40], [18, width], [22, height]]) {
    header.setUint32(offset, value, true);
  }
  header.setUint16(26, 1, true);
  header.setUint16(28, 24, true);
  const regions = sample.regions.map(([label, text, confidence = 0.99], i) => {
    const columns = sample.layout === "two-column" ? 2 : 1;
    const x = 2 + 32 * (i % columns), y = 2 + Math.floor(i / columns) * 10;
    const line = label + ": " + text;
    // Draw deterministic region marks. These pixels encode fixture identity and layout.
    for (let col = 0; col < 24; col++) {
      const offset = 54 + ((height - 1 - y) * width + x + col) * 3;
      header.setUint16(offset, line.charCodeAt(col % line.length), true);
    }
    return { id: "r" + i, page: 0, text: line, bounds: [x, y, 24, 1], confidence };
  });
  return { upload: { mime: "image/bmp", bytes }, regions };
}

export async function evaluateFixtures() {
  const totals = { dataset: manifest.version, samples: 0, supportedFields: 0, clarificationRequired: 0 };
  for (const sample of manifest.samples) {
    const { upload, regions } = renderLayout(sample);
    const image = inspectImage(sample.id, upload);
    assert.ok(image);
    const ocr = fixtureOcr(image, { pagesProcessed: 1, language: sample.language,
      status: sample.status ?? "complete", regions });
    const run = createPrescriptionService({
      ocr, extraction: fixtureExtraction, verification: fixtureVerification,
      store: new SyntheticRevisionStore(), medicationStore: new SyntheticPatientStore(), audit() {},
      clock: () => 1000,
      resolve: async () => ({ adult: true, access: { actorId: "fixture", patientId: "fixture",
        role: "patient", consent: "accepted", permissions: ["prescription:process", "prescription:review"],
        expiresAt: 2000 } }),
    });
    const candidate = await run(sample.id, { kind: "process", upload });
    assert.deepEqual(candidate.evidence.regions, regions);
    assert.deepEqual(candidate.extracted, Object.fromEntries(Object.entries(sample.expected).map(([field, i]) =>
      [field, { region: "r" + i, start: field.length + 2, value: sample.regions[i][1] }])));
    for (const field of sample.missing ?? []) assert.ok(candidate.missing.includes(field));
    assert.deepEqual(candidate.uncertain, sample.uncertain ?? []);
    assert.deepEqual(candidate.disagreements, sample.disagreements ?? []);
    const reviewed = await run(sample.id, { kind: "review", version: 1 });
    assert.equal(reviewed.status, sample.review);
    const altered = { ...upload, bytes: upload.bytes.slice() };
    altered.bytes[54] ^= 1;
    assert.equal(await run(sample.id + "-altered", { kind: "process", upload: altered }), null);
    totals.samples++;
    totals.supportedFields += Object.keys(sample.expected).length;
    if (reviewed.status === "clarification_required") totals.clarificationRequired++;
  }
  return totals;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(await evaluateFixtures()));
}

