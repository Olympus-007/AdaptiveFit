# AdaptiveFit architecture

## Database outline

Supabase Auth owns user identities. PostgreSQL stores `profiles`, `workout_logs`, `step_summaries`, `fitness_goals`, `community_groups`, `group_memberships`, `fitness_challenges`, and `fitness_challenge_participants`. User-owned rows reference `auth.users.id`. Row Level Security limits account data to its owner and lets signed-in users browse the community directory.

The website uses a transparent starter rule using the last seven days of workouts and the current weekly target. It suggests increasing the target by one after meeting it or reducing by one if it was missed. Users choose whether to accept the suggestion.

## Current status

Authentication, profile setup, workout logging, step summaries, goals, progress analytics, groups, and challenges are implemented. Both apps use the same Supabase account and database.

The mobile pedometer syncs while the app is open. Background step tracking and Health Connect integration are not implemented. Android pedometer access requires an Expo development build because Expo Go lacks the required motion permission.

Before presenting or releasing the app, run through sign-in, profile saving, workout logging, goal saving, community joining, and step tracking on the devices you plan to demonstrate. Configure production Supabase redirect URLs and mobile app identifiers before publishing to app stores.
