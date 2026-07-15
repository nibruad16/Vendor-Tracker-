import { createAdminClient } from "@/lib/supabase/admin";
import { getPhoneLookupVariants } from "@/lib/phone";
import { mapDbUser } from "@/lib/supabase/mappers";
import type { DbUser, SessionUser, User, UserRole } from "@/lib/types";

export function toSessionUser(user: User): SessionUser {
  return {
    id: user.id,
    role: user.role,
    phone: user.phone,
    name: user.name,
    uniqueCode: user.uniqueCode,
  };
}

export async function findUserByPhone(phone: string): Promise<User | null> {
  const supabase = createAdminClient();
  const variants = getPhoneLookupVariants(phone);

  for (const variant of variants) {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("phone", variant)
      .maybeSingle();

    if (error) throw error;
    if (data) return mapDbUser(data as DbUser);
  }

  return null;
}

export async function findUserById(id: string): Promise<User | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data ? mapDbUser(data as DbUser) : null;
}

export async function findUserByUniqueCode(code: string): Promise<User | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("unique_code", code.toUpperCase())
    .maybeSingle();

  if (error) throw error;
  return data ? mapDbUser(data as DbUser) : null;
}

export async function createUser(input: {
  role: UserRole;
  name: string;
  phone: string;
  passwordHash: string;
  uniqueCode?: string | null;
  managerId?: string | null;
  directorId?: string | null;
}): Promise<User> {
  const supabase = createAdminClient();
  const row = {
    role: input.role,
    name: input.name,
    phone: input.phone,
    password_hash: input.passwordHash,
    unique_code: input.uniqueCode ?? null,
    manager_id: input.managerId ?? null,
    director_id: input.directorId ?? null,
  };

  const { data, error } = await supabase
    .from("users")
    .insert(row)
    .select("*")
    .single();

  if (error) throw error;
  return mapDbUser(data as DbUser);
}

export async function updateUser(
  id: string,
  input: { name: string; phone: string; passwordHash?: string },
): Promise<User | null> {
  const supabase = createAdminClient();
  const updates: Record<string, string> = {
    name: input.name,
    phone: input.phone,
  };

  if (input.passwordHash) {
    updates.password_hash = input.passwordHash;
  }

  const { data, error } = await supabase
    .from("users")
    .update(updates)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) throw error;
  return data ? mapDbUser(data as DbUser) : null;
}

export async function listSalesByDirector(directorId: string): Promise<User[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("role", "sales")
    .eq("director_id", directorId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data as DbUser[]).map(mapDbUser);
}

export async function listDirectorsByManager(managerId: string): Promise<User[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("role", "director")
    .eq("manager_id", managerId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data as DbUser[]).map(mapDbUser);
}

export async function listSalesByManager(managerId: string): Promise<User[]> {
  const supabase = createAdminClient();

  const { data: directors, error: directorsError } = await supabase
    .from("users")
    .select("id")
    .eq("role", "director")
    .eq("manager_id", managerId);

  if (directorsError) throw directorsError;

  const directorIds = (directors ?? []).map((row) => row.id as string);

  const { data: byManager, error: byManagerError } = await supabase
    .from("users")
    .select("*")
    .eq("role", "sales")
    .eq("manager_id", managerId)
    .order("created_at", { ascending: false });

  if (byManagerError) throw byManagerError;

  let byDirector: DbUser[] = [];
  if (directorIds.length > 0) {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("role", "sales")
      .in("director_id", directorIds)
      .order("created_at", { ascending: false });

    if (error) throw error;
    byDirector = (data as DbUser[]) ?? [];
  }

  const merged = new Map<string, User>();
  for (const row of [...((byManager as DbUser[]) ?? []), ...byDirector]) {
    merged.set(row.id, mapDbUser(row));
  }

  return [...merged.values()].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export async function countSalesByDirector(directorId: string): Promise<number> {
  const supabase = createAdminClient();
  const { count, error } = await supabase
    .from("users")
    .select("*", { count: "exact", head: true })
    .eq("role", "sales")
    .eq("director_id", directorId);

  if (error) throw error;
  return count ?? 0;
}

export async function countDirectorsByManager(managerId: string): Promise<number> {
  const supabase = createAdminClient();
  const { count, error } = await supabase
    .from("users")
    .select("*", { count: "exact", head: true })
    .eq("role", "director")
    .eq("manager_id", managerId);

  if (error) throw error;
  return count ?? 0;
}

export async function updateUserPassword(
  id: string,
  passwordHash: string,
): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("users")
    .update({ password_hash: passwordHash })
    .eq("id", id);

  if (error) throw error;
}

export async function listUsersByRole(role: UserRole): Promise<User[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("role", role)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data as DbUser[]).map(mapDbUser);
}
