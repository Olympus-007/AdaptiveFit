export type WorkoutSource = "manual" | "device";

export interface WorkoutLog {
  id: string;
  userId: string;
  activityType: string;
  startedAt: string;
  durationMinutes: number;
  source: WorkoutSource;
}
