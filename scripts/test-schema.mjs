import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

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

const REQUIRED_TABLES = ["users", "visits", "notifications", "password_reset_codes"];

async function main() {
  loadEnvFile(path.join(process.cwd(), ".env.local"));

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  console.log("Supabase schema test\n");

  if (!url || !serviceKey) {
    console.error("Missing Supabase keys in .env.local");
    console.error("Complete Block 1 first, then run the SQL in supabase/schema.sql");
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  for (const table of REQUIRED_TABLES) {
    const { error } = await supabase.from(table).select("*").limit(1);

    if (error) {
      console.error(`Table "${table}": NOT FOUND or not accessible`);
      console.error(`  ${error.message}`);
      console.error("\nRun supabase/schema.sql in Supabase SQL Editor first.");
      process.exit(1);
    }

    console.log(`Table "${table}": OK`);
  }

  console.log("\nSuccess! Database schema is ready for Block 3.");
}

main().catch((error) => {
  console.error("Schema test failed:", error.message || error);
  process.exit(1);
});
