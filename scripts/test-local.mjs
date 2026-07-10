import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const BASE_URL = process.env.TEST_BASE_URL?.trim() || "http://localhost:3000";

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

function pass(label) {
  console.log(`  OK  ${label}`);
}

function fail(label, detail) {
  console.error(`  FAIL  ${label}`);
  if (detail) console.error(`        ${detail}`);
  process.exit(1);
}

async function request(method, route, { body, cookie } = {}) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (cookie) headers.Cookie = cookie;

  const response = await fetch(`${BASE_URL}${route}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const setCookie = response.headers.getSetCookie?.() ?? [];
  const text = await response.text();
  let json = null;

  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  return { response, json, setCookie, text };
}

function sessionCookie(setCookie) {
  const match = setCookie.find((value) => value.startsWith("vt_session="));
  return match?.split(";")[0] ?? null;
}

async function main() {
  loadEnvFile(path.join(process.cwd(), ".env.local"));

  console.log("Local end-to-end test\n");
  console.log(`Base URL: ${BASE_URL}\n`);

  // --- Health ---
  console.log("Health checks");

  try {
    const supabaseHealth = await request("GET", "/api/health/supabase");
    if (!supabaseHealth.response.ok || !supabaseHealth.json?.ok) {
      fail("Supabase health", supabaseHealth.json?.error || supabaseHealth.text);
    }
    pass("Supabase health");

    const schemaHealth = await request("GET", "/api/health/schema");
    if (!schemaHealth.response.ok || !schemaHealth.json?.ok) {
      fail("Schema health", schemaHealth.json?.error || schemaHealth.text);
    }
    pass("Schema health");
  } catch (error) {
    fail(
      "Dev server reachable",
      `${error.message}\nStart the app with: npm run dev`,
    );
  }

  // --- Lookup seeded org codes ---
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) {
    fail("Supabase env", "Missing keys in .env.local");
  }

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: director, error: directorError } = await supabase
    .from("users")
    .select("id, unique_code, phone")
    .eq("role", "director")
    .limit(1)
    .maybeSingle();

  if (directorError || !director) {
    fail("Seed data", "No director found. Run: npm run seed:org");
  }

  const salesPhone = "0900000099";
  const salesPassword = "SalesTest123";

  // --- Auth: manager ---
  console.log("\nAuth");

  const managerLogin = await request("POST", "/api/auth/login", {
    body: { phone: "0900000001", password: "Manager123" },
  });

  if (!managerLogin.response.ok) {
    fail("Manager login", managerLogin.json?.error || managerLogin.text);
  }
  pass("Manager login");

  const managerCookie = sessionCookie(managerLogin.setCookie);
  if (!managerCookie) fail("Manager session cookie", "vt_session not set");

  const managerMe = await request("GET", "/api/auth/me", { cookie: managerCookie });
  if (!managerMe.response.ok || managerMe.json?.user?.role !== "manager") {
    fail("Manager /api/auth/me", managerMe.json?.error || managerMe.text);
  }
  pass("Manager session (/api/auth/me)");

  await request("POST", "/api/auth/logout", { cookie: managerCookie });

  // --- Auth: director ---
  const directorLogin = await request("POST", "/api/auth/login", {
    body: { phone: "0900000002", password: "Director123" },
  });

  if (!directorLogin.response.ok) {
    fail("Director login", directorLogin.json?.error || directorLogin.text);
  }
  pass("Director login");

  // --- Register or reuse sales rep ---
  const { data: existingSales } = await supabase
    .from("users")
    .select("id, phone")
    .eq("role", "sales")
    .eq("phone", salesPhone)
    .maybeSingle();

  if (!existingSales) {
    const register = await request("POST", "/api/auth/register", {
      body: {
        role: "sales",
        name: "Test Sales Rep",
        phone: salesPhone,
        password: salesPassword,
        directorCode: director.unique_code,
      },
    });

    if (!register.response.ok) {
      fail("Sales registration", JSON.stringify(register.json?.error || register.text));
    }
    pass("Sales registration");
  } else {
    pass("Sales account already exists - reusing");
  }

  const salesLogin = await request("POST", "/api/auth/login", {
    body: { phone: salesPhone, password: salesPassword },
  });

  if (!salesLogin.response.ok) {
    fail("Sales login", salesLogin.json?.error || salesLogin.text);
  }
  pass("Sales login");

  const salesCookie = sessionCookie(salesLogin.setCookie);
  if (!salesCookie) fail("Sales session cookie", "vt_session not set");

  // --- Visit + Google Sheets ---
  console.log("\nVisits");

  const visit = await request("POST", "/api/visits", {
    cookie: salesCookie,
    body: {
      businessName: "Local Test Hotel",
      sector: "hotel",
      area: "Bole",
      contactName: "Test Contact",
      phone: "0911223344",
      website: "https://example.com",
      status: "follow-up",
      notes: "Local smoke test - safe to delete",
    },
  });

  if (!visit.response.ok || !visit.json?.visit?.id) {
    fail("Create visit", visit.json?.error || visit.text);
  }
  pass(`Create visit (${visit.json.visit.id})`);

  if (visit.json.sheet === "synced") {
    pass("Google Sheets export");
  } else if (visit.json.sheet === "not_configured") {
    pass("Google Sheets export (skipped — not configured)");
  } else {
    fail("Google Sheets export", `sheet status: ${visit.json.sheet}`);
  }

  const listVisits = await request("GET", "/api/visits", { cookie: salesCookie });
  if (!listVisits.response.ok || !Array.isArray(listVisits.json?.visits)) {
    fail("List visits", listVisits.json?.error || listVisits.text);
  }
  pass(`List visits (${listVisits.json.visits.length} total)`);

  // --- Admin protection ---
  console.log("\nAdmin");

  const badAdmin = await request("POST", "/api/admin/create-manager", {
    body: {
      adminSecret: "wrong-secret",
      name: "Should Fail",
      phone: "0900000888",
      password: "Password123",
    },
  });

  if (badAdmin.response.status !== 403) {
    fail("Admin secret protection", `Expected 403, got ${badAdmin.response.status}`);
  }
  pass("Admin secret rejects invalid key");

  const goodAdmin = await request("POST", "/api/admin/create-manager", {
    body: {
      adminSecret: process.env.ADMIN_SECRET,
      name: "Smoke Test Manager",
      phone: "0900000777",
      password: "Password123",
    },
  });

  if (goodAdmin.response.status === 201 || goodAdmin.response.ok) {
    pass("Admin create-manager with valid secret");
  } else if (goodAdmin.response.status === 409) {
    pass("Admin create-manager (phone already used — OK)");
  } else {
    fail("Admin create-manager", goodAdmin.json?.error || goodAdmin.text);
  }

  console.log("\nAll local tests passed!");
}

main().catch((error) => {
  console.error("\nTest failed:", error.message || error);
  process.exit(1);
});
