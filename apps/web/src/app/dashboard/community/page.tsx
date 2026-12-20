import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateChallengeMembership, updateGroupMembership } from "./actions";

type CommunityPageProps = {
  searchParams: Promise<{ status?: string }>;
};

function dateKey(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function displayDate(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default async function CommunityPage({ searchParams }: CommunityPageProps) {
  const [{ status }, supabase] = await Promise.all([searchParams, createClient()]);
  const { data: authData } = await supabase.auth.getClaims();
  const userId = authData?.claims.sub;
  if (typeof userId !== "string") redirect("/login");

  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - (weekStart.getDay() + 6) % 7);
  weekStart.setHours(0, 0, 0, 0);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  const nextWeekStart = new Date(weekEnd);
  nextWeekStart.setDate(nextWeekStart.getDate() + 1);
  const weekStartKey = dateKey(weekStart);
  const weekEndKey = dateKey(weekEnd);

  const [groupsResult, groupMembersResult, challengesResult, participantsResult] = await Promise.all([
    supabase.from("community_groups").select("id, slug, name, category, description, accent").order("name"),
    supabase.from("group_memberships").select("group_id").eq("user_id", userId),
    supabase.from("fitness_challenges").select("id, slug, group_id, title, description, goal_type, goal_target, goal_unit").order("title"),
    supabase.from("fitness_challenge_participants").select("challenge_id").eq("user_id", userId),
  ]);

  const migrationMissing = Boolean(groupsResult.error || groupMembersResult.error || challengesResult.error || participantsResult.error);
  const groups = groupsResult.data ?? [];
  const groupMembers = groupMembersResult.data ?? [];
  const challenges = challengesResult.data ?? [];
  const participants = participantsResult.data ?? [];
  const joinedGroups = new Set(groupMembers.map((member) => member.group_id));
  const joinedChallenges = new Set(participants.map((participant) => participant.challenge_id));

  let workoutLogs: { started_at: string; duration_minutes: number }[] = [];
  if (challenges.length) {
    const { data } = await supabase.from("workout_logs").select("started_at, duration_minutes").gte("started_at", weekStart.toISOString()).lt("started_at", nextWeekStart.toISOString());
    workoutLogs = data ?? [];
  }

  const statusMessage = status === "updated"
    ? "Your community membership was updated."
    : status === "error"
      ? "That change could not be saved. Please try again."
      : status === "invalid"
        ? "Please choose a group or challenge and try again."
        : "";

  return (
    <div className="dashboard-view">
      <div className="page-heading">
        <div><p className="eyebrow">MOVE BETTER, TOGETHER</p><h1>Community</h1><p className="muted">Find encouragement from people building healthy habits too.</p></div>
        <span className="soft-pill">{migrationMissing ? "SETUP NEEDED" : "YOUR COMMUNITY"}</span>
      </div>

      {statusMessage && <p className={status === "error" || status === "invalid" ? "auth-message auth-error" : "auth-message"} role={status === "error" || status === "invalid" ? "alert" : "status"}>{statusMessage}</p>}

      <section className="community-hero"><div><span className="banner-kicker">YOU DON’T HAVE TO DO IT ALONE</span><h2>Make room for a little encouragement.</h2><p>Join a group that feels like you, or take on a gentle challenge with the community.</p></div><div className="community-orbit" aria-hidden="true"><span>✦</span><span>●</span><span>✳</span></div></section>

      {migrationMissing ? (
        <section className="panel community-setup"><p className="eyebrow">ONE-TIME SETUP</p><h2>Community tables are not ready yet.</h2><p className="muted">Run <code>supabase/migrations/202611020001_create_community.sql</code> in the Supabase SQL Editor, then refresh this page.</p></section>
      ) : (
        <>
          <div className="community-section-heading"><div><h2>Groups to explore</h2><p className="muted">Meet people who enjoy moving in similar ways.</p></div></div>
          <section className="community-grid">
            {groups.map((group) => {
              const isMember = joinedGroups.has(group.id);
              return (
                <article className="panel group-card" key={group.id}>
                  <div className={`group-art ${group.accent}`} aria-hidden="true"><span>{group.name.slice(0, 1)}</span></div>
                  <p className="eyebrow">{group.category}</p>
                  <h3>{group.name}</h3>
                  <p className="muted">{group.description}</p>
                  <div className="group-card-footer"><span className="member-count">{isMember ? "You’re a member" : "Open to join"}</span>
                    <form action={updateGroupMembership}>
                      <input type="hidden" name="item_id" value={group.id} />
                      <input type="hidden" name="intent" value={isMember ? "leave" : "join"} />
                      <button className={isMember ? "secondary-button" : "primary-button"} type="submit">{isMember ? "Leave group" : "Join group"}</button>
                    </form>
                  </div>
                </article>
              );
            })}
          </section>

          <div className="community-section-heading challenge-heading"><div><h2>This week’s challenges</h2><p className="muted">Log workouts as usual to see your progress update.</p></div></div>
          <section className="challenge-grid">
            {challenges.map((challenge) => {
              const isJoined = joinedChallenges.has(challenge.id);
              const logsInChallenge = workoutLogs.filter((log) => {
                const key = dateKey(log.started_at);
                return key >= weekStartKey && key <= weekEndKey;
              });
              const current = challenge.goal_type === "workouts" ? logsInChallenge.length : logsInChallenge.reduce((sum, log) => sum + log.duration_minutes, 0);
              const percentage = Math.min(100, Math.round((current / challenge.goal_target) * 100));
              const groupName = groups.find((group) => group.id === challenge.group_id)?.name;
              return (
                <article className="panel challenge-card" key={challenge.id}>
                  <div className="challenge-card-top"><span className="challenge-icon" aria-hidden="true">✳</span><span className="soft-pill">THIS WEEK · {displayDate(weekEndKey)}</span></div>
                  <p className="eyebrow">{groupName ? `${groupName.toUpperCase()} CHALLENGE` : "COMMUNITY CHALLENGE"}</p>
                  <h3>{challenge.title}</h3>
                  <p className="muted">{challenge.description}</p>
                  <div className="challenge-goal"><strong>{challenge.goal_target}</strong><span>{challenge.goal_unit} by {displayDate(weekEndKey)}</span></div>
                  {isJoined && <div className="challenge-progress"><div className="challenge-progress-label"><span>Your progress</span><strong>{current} / {challenge.goal_target} {challenge.goal_unit}</strong></div><div className="progress-track"><span style={{ width: `${percentage}%` }} /></div></div>}
                  <form action={updateChallengeMembership}>
                    <input type="hidden" name="item_id" value={challenge.id} />
                    <input type="hidden" name="intent" value={isJoined ? "leave" : "join"} />
                    <button className={isJoined ? "secondary-button" : "primary-button"} type="submit">{isJoined ? "Leave challenge" : "Join challenge"}</button>
                  </form>
                </article>
              );
            })}
          </section>
        </>
      )}
    </div>
  );
}
