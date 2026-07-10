import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";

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

function generateCode(prefix) {
  return `${prefix}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

async function main() {
  loadEnvFile(path.join(process.cwd(), ".env.local"));

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceKey) {
    console.error("Missing Supabase keys in .env.local");
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const password = "Manager123";
  const passwordHash = await bcrypt.hash(password, 12);
  const managerCode = generateCode("MGR");
  const directorCode = generateCode("DIR");

  const { data: existingManager } = await supabase
    .from("users")
    .select("id, unique_code")
    .eq("role", "manager")
    .limit(1)
    .maybeSingle();

  let managerId;
  let finalManagerCode;

  if (existingManager) {
    managerId = existingManager.id;
    finalManagerCode = existingManager.unique_code;
    console.log("Manager already exists — reusing it.");
  } else {
    const { data: manager, error: managerError } = await supabase
      .from("users")
      .insert({
        role: "manager",
        name: "Bayntech Manager",
        phone: "0900000001",
        password_hash: passwordHash,
        unique_code: managerCode,
      })
      .select("*")
      .single();

    if (managerError) throw managerError;
    managerId = manager.id;
    finalManagerCode = manager.unique_code;
  }

  const { data: existingDirector } = await supabase
    .from("users")
    .select("id, unique_code, phone")
    .eq("role", "director")
    .eq("manager_id", managerId)
    .limit(1)
    .maybeSingle();

  let finalDirectorCode;

  if (existingDirector) {
    finalDirectorCode = existingDirector.unique_code;
    console.log("Director already exists — reusing it.");
  } else {
    const directorPassword = "Director123";
    const directorHash = await bcrypt.hash(directorPassword, 12);

    const { data: director, error: directorError } = await supabase
      .from("users")
      .insert({
        role: "director",
        name: "Bayntech Director",
        phone: "0900000002",
        password_hash: directorHash,
        unique_code: directorCode,
        manager_id: managerId,
      })
      .select("*")
      .single();

    if (directorError) throw directorError;
    finalDirectorCode = director.unique_code;

    console.log("\nDirector test account:");
    console.log("  Phone:    0900000002");
    console.log("  Password: Director123");
  }

  console.log("\nOrganization seeded successfully!\n");
  console.log("Manager code (for directors to register):");
  console.log(`  ${finalManagerCode}`);
  console.log("\nDirector code (for sales to register):");
  console.log(`  ${finalDirectorCode}`);
  console.log("\nManager login (if newly created):");
  console.log("  Phone:    0900000001");
  console.log("  Password: Manager123");
}

main().catch((error) => {
  console.error("Seed failed:", error.message || error);
  process.exit(1);
});
