"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type GoalType = "workouts" | "minutes" | "steps";

export async function saveFitnessGoal(goalType: string, target: number) {
  const limits: Record<GoalType, { min: number; max: number }> = {
    workouts: { min: 1, max: 14 },
    minutes: { min: 100, max: 100000 },
    steps: { min: 100, max: 100000 },
  };

  if (!(goalType in limits) || !Number.isInteger(target)) {
    return { error: "Choose a valid goal and target." };
  }

  const type = goalType as GoalType;
  if (target < limits[type].min || target > limits[type].max) {
    return { error: `Enter a target between ${limits[type].min.toLocaleString()} and ${limits[type].max.toLocaleString()}.` };
  }

  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getClaims();
  const userId = authData?.claims.sub;
  if (typeof userId !== "string") return { error: "Please sign in again to save your goal." };

  const { error } = await supabase.from("fitness_goals").upsert({
    user_id: userId,
    goal_type: type,
    target,
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id" });

  if (error) return { error: "Your goal could not be saved. Apply the fitness goals database migration, then try again." };

  revalidatePath("/dashboard/goals");
  revalidatePath("/dashboard");
  return { success: true };
}
