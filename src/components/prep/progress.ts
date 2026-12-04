// Each person's progress is one row in the study_progress table, readable only by them.
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import type { AppState } from "./types";

export async function fetchProgress(userId: string): Promise<Partial<AppState> | null> {
  const { data, error } = await supabase
    .from("study_progress")
    .select("state")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data ? (data.state as unknown as Partial<AppState>) : null;
}

export async function saveProgress(userId: string, state: AppState): Promise<void> {
  const { error } = await supabase.from("study_progress").upsert({
    user_id: userId,
    state: state as unknown as NonNullable<Json>,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}
