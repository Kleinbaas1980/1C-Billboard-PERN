export function recordedTime(value?: string | null) {
  return value
    ? new Date(value).toLocaleString("en-ZA", {
        timeZone: "Africa/Johannesburg",
        hour12: false,
      }) + " SAST"
    : "Not recorded";
}
const escapeXml = (v: string) =>
  v.replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[c]!,
  );
export function isSupportedPhoto(bytes: Uint8Array, type: string) {
  return type === "image/jpeg"
    ? bytes.length > 3 &&
        bytes[0] === 255 &&
        bytes[1] === 216 &&
        bytes[2] === 255
    : type === "image/png"
      ? bytes.length > 8 &&
        [137, 80, 78, 71, 13, 10, 26, 10].every((b, i) => bytes[i] === b)
      : type === "image/webp"
        ? bytes.length > 12 &&
          String.fromCharCode(...bytes.subarray(0, 4)) === "RIFF" &&
          String.fromCharCode(...bytes.subarray(8, 12)) === "WEBP"
        : false;
}
// A generated SVG holds the original full photo and a server-generated stamp band.
// The photo uses meet (letterboxing), so none of the original image is cropped.
export function stampedPhoto(
  bytes: Uint8Array,
  type: string,
  assetId: string,
  uploadedAt: string,
  assessor: string,
  scannedAt?: string,
) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192)
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  const image = btoa(binary);
  const lines = [
    "Asset " + assetId + " | Upload: " + recordedTime(uploadedAt),
    "Assessor: " + assessor.slice(0, 100),
    scannedAt
      ? "Scan: " + recordedTime(scannedAt)
      : "Upload recorded on server",
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1600" height="1320" viewBox="0 0 1600 1320"><rect width="1600" height="1320" fill="#202020"/><image width="1600" height="1200" preserveAspectRatio="xMidYMid meet" xlink:href="data:${type};base64,${image}"/><rect y="1200" width="1600" height="120" fill="#ffffff"/><rect y="1200" width="12" height="120" fill="#ff6b00"/>${lines.map((line, i) => `<text x="28" y="${1232 + i * 34}" font-family="Arial, sans-serif" font-size="26" fill="#222">${escapeXml(line)}</text>`).join("")}</svg>`;
}
