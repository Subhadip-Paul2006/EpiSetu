import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../tgcloud/", import.meta.url));
const expected = new Set(["schema.js", "handlers/message.js", "handlers/callback_query.js",
  "lib/application/router.js", "lib/application/workflows.js"]);
const found = [];
async function visit(dir) {
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, item.name);
    if (item.isDirectory()) await visit(path);
    else found.push(path);
  }
}
await visit(root);
for (const name of expected) {
  if (!found.some((path) => relative(root, path).replaceAll("\\", "/") === name)) {
    throw new Error(`Missing deployment module: ${name}`);
  }
}
for (const path of found) {
  const name = relative(root, path).replaceAll("\\", "/");
  if (!name.endsWith(".js") || !(/^(schema\.js|handlers\/[^/]+\.js|lib\/.+\.js)$/.test(name))) {
    throw new Error(`Unsupported deployed path: ${name}`);
  }
  execFileSync(process.execPath, ["--check", path], { stdio: "pipe" });
  const source = await readFile(path, "utf8");
  if (/\b(?:process\s*\.|Buffer\s*\.|require\s*\(|set(?:Interval|Timeout)\s*\(|__dirname\b|__filename\b)/.test(source)) {
    throw new Error(`Unsupported Node or timer API in ${name}`);
  }
  if (/(?:[0-9]{7,16}:[A-Za-z0-9_-]{32,}|AIza[A-Za-z0-9_-]{35}|-----BEGIN (?:RSA |EC )?PRIVATE KEY-----)/.test(source)) {
    throw new Error(`Potential credential in ${name}`);
  }
  if (name.startsWith("handlers/") && !/createApplication\(new TelegramRepository\(\)\)/.test(source)) {
    throw new Error(`Handler must use the default onboarding-only composition: ${name}`);
  }
  if (name === "schema.js" && ([...source.matchAll(/\btable\(\s*["']([^"']+)["']/g)].map(match => match[1]).join() !== "onboarding")) {
    throw new Error("Telegram schema must contain only onboarding");
  }
  for (const match of source.matchAll(/(?:\bfrom\s*|\bimport\s*(?:\(\s*)?)["']([^"']+)["']/g)) {
    const specifier = match[1];
    if (!specifier) continue;
    if (specifier === "sdk" || specifier.startsWith("sdk/")) continue;
    if (!specifier.startsWith(".") || !specifier.endsWith(".js")) throw new Error(`Unsupported import ${specifier} in ${name}`);
    const resolved = fileURLToPath(new URL(specifier, pathToFileURL(path)));
    if (!relative(root, resolved) || relative(root, resolved).startsWith("..")) throw new Error(`Import escapes tgcloud: ${name}`);
    if (!found.includes(resolved)) throw new Error(`Missing relative import ${specifier} in ${name}`);
  }
}
console.log(`Verified ${found.length} Telegram-compatible JavaScript modules locally.`);
