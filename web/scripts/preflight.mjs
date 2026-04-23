import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";

const webRoot = process.cwd();
const envPath = resolve(webRoot, ".env");

const requiredEnv = [
  "VITE_FIREBASE_API_KEY",
  "VITE_FIREBASE_AUTH_DOMAIN",
  "VITE_FIREBASE_PROJECT_ID",
  "VITE_FIREBASE_STORAGE_BUCKET",
  "VITE_FIREBASE_MESSAGING_SENDER_ID",
  "VITE_FIREBASE_APP_ID"
];

function parseEnv(text) {
  const out = {};
  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    const val = line.slice(eqIdx + 1).trim();
    out[key] = val;
  }
  return out;
}

function fail(message) {
  console.error(`\n[preflight] ${message}`);
  process.exitCode = 1;
}

console.log("[preflight] Running web setup checks...");

if (!existsSync(envPath)) {
  fail("Missing web/.env. Create it from web/.env.example");
} else {
  const env = parseEnv(readFileSync(envPath, "utf8"));
  const missing = requiredEnv.filter((k) => !env[k] || env[k].length === 0);
  if (missing.length > 0) {
    fail(`Missing required env vars in web/.env: ${missing.join(", ")}`);
  } else {
    console.log("[preflight] .env keys look good");
  }
}

const nodeMajor = Number(process.versions.node.split(".")[0]);
if (Number.isNaN(nodeMajor) || nodeMajor < 18) {
  fail(`Node ${process.versions.node} found. Use Node 18+ for Vite/Firebase tooling.`);
} else {
  console.log(`[preflight] Node version OK (${process.versions.node})`);
}

const firebaseDir = resolve(webRoot, "../firebase");
const functionsPackage = resolve(firebaseDir, "functions/package.json");
if (!existsSync(functionsPackage)) {
  fail("Missing firebase/functions/package.json. Backend functions folder not found.");
} else {
  console.log("[preflight] Firebase backend folder found");
}

if (process.exitCode && process.exitCode !== 0) {
  console.error("\n[preflight] FAILED. Fix issues above, then re-run `npm run preflight`.");
  process.exit(process.exitCode);
}

console.log("\n[preflight] All checks passed.");
