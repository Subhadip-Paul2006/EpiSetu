export interface Upload {
  mime: string;
  bytes: Uint8Array;
}
export interface DocumentImage {
  id: string;
  classification: "SENSITIVE_HEALTH";
  width: number;
  height: number;
  // Canonical bottom-up BGR pixels, including zeroed row padding.
  pixels: Uint8Array;
}

export const MAX_DOCUMENT_BYTES = 2 * 1024 * 1024;

export function inspectImage(id: string, upload: Upload): DocumentImage | null {
  const { bytes, mime } = upload;
  if (mime !== "image/bmp" || !(bytes instanceof Uint8Array) || bytes.length < 58 ||
      bytes.length > MAX_DOCUMENT_BYTES || bytes[0] !== 66 || bytes[1] !== 77) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const width = view.getInt32(18, true);
  const height = view.getInt32(22, true);
  if (width < 1 || height < 1 || width > 1024 || height > 1024) return null;
  const stride = Math.ceil(width * 3 / 4) * 4;
  const size = height * stride;
  if (view.getUint32(2, true) !== bytes.length || view.getUint32(6, true) !== 0 ||
      view.getUint32(10, true) !== 54 || view.getUint32(14, true) !== 40 ||
      view.getUint16(26, true) !== 1 || view.getUint16(28, true) !== 24 ||
      view.getUint32(30, true) !== 0 || ![0, size].includes(view.getUint32(34, true)) ||
      view.getUint32(46, true) !== 0 || view.getUint32(50, true) !== 0 ||
      bytes.length !== size + 54) return null;

  const pixels = new Uint8Array(size);
  for (let offset = 0; offset < size; offset += stride) {
    pixels.set(bytes.subarray(54 + offset, 54 + offset + width * 3), offset);
  }
  return { id, classification: "SENSITIVE_HEALTH", width, height, pixels };
}

