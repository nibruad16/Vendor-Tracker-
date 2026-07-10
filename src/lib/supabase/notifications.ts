import { createAdminClient } from "@/lib/supabase/admin";
import { mapDbNotification } from "@/lib/supabase/mappers";
import type { DbNotification, Notification, NotificationType } from "@/lib/types";

export async function createNotification(input: {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  metadata?: Record<string, unknown>;
}): Promise<Notification> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("notifications")
    .insert({
      user_id: input.userId,
      type: input.type,
      title: input.title,
      message: input.message,
      metadata: input.metadata ?? {},
    })
    .select("*")
    .single();

  if (error) throw error;
  return mapDbNotification(data as DbNotification);
}
