# Supabase migrations

To apply a migration for this beginner setup:

1. Open your Supabase project and go to **SQL Editor**.
2. Open the `.sql` migration file from this folder and copy its contents into a new SQL query.
3. Click **Run**. The migrations add profile, workout, daily step-summary, community, and fitness-goal tables with row-level access rules.

Apply migrations in timestamp order. The fitness-goal migration is `migrations/202611150001_create_fitness_goals.sql`.

Keep migrations in this folder as the project's history of database changes.
