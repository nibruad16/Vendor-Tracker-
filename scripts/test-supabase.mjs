import fs from "node:fs";
import path from "node:path";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;

  const lines = fs.readFileSync(filePath, "utf8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;

    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim();
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function mask(value) {
  if (!value || value.length < 8) return "(missing)";
  return `${value.slice(0, 4)}...${value.slice(-4)}`;
}

async function main() {
  loadEnvFile(path.join(process.cwd(), ".env.local"));

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  console.log("Supabase connection test\n");

  const missing = [];
  if (!url) missing.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!anonKey) missing.push("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  if (!serviceKey) missing.push("SUPABASE_SERVICE_ROLE_KEY");

  if (missing.length > 0) {
    console.error("Missing in .env.local:");
    missing.forEach((key) => console.error(`  - ${key}`));
    console.error("\nGet these from: Supabase Dashboard → Project Settings → API");
    process.exit(1);
  }

  console.log(`Project URL: ${url}`);
  console.log(`Anon key:    ${mask(anonKey)}`);
  console.log(`Service key: ${mask(serviceKey)}`);
  console.log("");

  const response = await fetch(`${url}/rest/v1/`, {
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
    },
  });

  if (!response.ok) {
    console.error(`Failed: Supabase REST API returned ${response.status}`);
    process.exit(1);
  }

  console.log("Success! Your app can reach Supabase.");
  console.log("Next step: Block 2 — create users, visits, and notifications tables.");
}

main().catch((error) => {
  console.error("Test failed:", error.message || error);
  process.exit(1);
});
