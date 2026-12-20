"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type CommunityTable = "group_memberships" | "fitness_challenge_participants";

async function updateMembership(formData: FormData, table: CommunityTable, idColumn: "group_id" | "challenge_id") {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getClaims();
  const userId = authData?.claims.sub;
  if (typeof userId !== "string") redirect("/login");

  const itemId = formData.get("item_id");
  const intent = formData.get("intent");
  if (typeof itemId !== "string" || !itemId || (intent !== "join" && intent !== "leave")) {
    redirect("/dashboard/community?status=invalid");
  }

  const result = intent === "join"
    ? await supabase.from(table).insert({ [idColumn]: itemId, user_id: userId })
    : await supabase.from(table).delete().eq(idColumn, itemId).eq("user_id", userId);

  if (result.error && !(intent === "join" && result.error.code === "23505")) {
    redirect("/dashboard/community?status=error");
  }

  revalidatePath("/dashboard/community");
  redirect("/dashboard/community?status=updated");
}

export async function updateGroupMembership(formData: FormData) {
  await updateMembership(formData, "group_memberships", "group_id");
}

export async function updateChallengeMembership(formData: FormData) {
  await updateMembership(formData, "fitness_challenge_participants", "challenge_id");
}
