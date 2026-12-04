import type {
  ActivityContext,
  AgeGroup,
  ExerciseFrequency,
  PrimaryGoal,
  UserBaselineProfile,
} from '@/lib/types';
import { getPool } from '../db';
import { ApiError } from '../errors';

export interface PublicUser {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
  onboarding_completed: boolean;
  profile: UserBaselineProfile | null;
}

interface UserJoinedRow {
  id: string;
  email: string;
  full_name: string;
  created_at: Date;
  age_group: AgeGroup | null;
  baseline_sleep_hours: string | number | null;
  baseline_caffeine_cups: number | null;
  default_activity_context: ActivityContext | null;
  exercise_frequency: ExerciseFrequency | null;
  primary_goal: PrimaryGoal | null;
}

interface UserCredRow {
  id: string;
  password_hash: string;
}

function toPublicUser(row: UserJoinedRow): PublicUser {
  const hasProfile = row.age_group !== null && row.default_activity_context !== null;
  const profile: UserBaselineProfile | null = hasProfile
    ? {
        age_group: row.age_group as AgeGroup,
        baseline_sleep_hours: Number(row.baseline_sleep_hours ?? 7),
        baseline_caffeine_cups: Number(row.baseline_caffeine_cups ?? 1),
        default_activity_context: row.default_activity_context as ActivityContext,
        exercise_frequency: (row.exercise_frequency ?? '1-2x/minggu') as ExerciseFrequency,
        primary_goal: (row.primary_goal ?? 'Kelola Stres') as PrimaryGoal,
      }
    : null;

  return {
    id: row.id,
    email: row.email,
    full_name: row.full_name,
    created_at: row.created_at.toISOString(),
    onboarding_completed: hasProfile,
    profile,
  };
}

export async function createUser(input: {
  email: string;
  passwordHash: string;
  fullName: string;
}): Promise<PublicUser> {
  try {
    const { rows } = await getPool().query<{
      id: string;
      email: string;
      full_name: string;
      created_at: Date;
    }>(
      `insert into public.users (email, password_hash, full_name)
       values ($1, $2, $3)
       returning id, email, full_name, created_at`,
      [input.email, input.passwordHash, input.fullName],
    );
    const row = rows[0];
    return {
      id: row.id,
      email: row.email,
      full_name: row.full_name,
      created_at: row.created_at.toISOString(),
      onboarding_completed: false,
      profile: null,
    };
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new ApiError(409, 'EMAIL_TAKEN', 'Email ini sudah terdaftar. Silakan masuk.');
    }
    throw error;
  }
}

/** Dipakai hanya untuk verifikasi kredensial; berisi password_hash. */
export async function findCredentialsByEmail(
  email: string,
): Promise<{ id: string; passwordHash: string } | null> {
  const { rows } = await getPool().query<UserCredRow>(
    `select id, password_hash from public.users where lower(email) = lower($1) limit 1`,
    [email],
  );

  const row = rows[0];
  return row ? { id: row.id, passwordHash: row.password_hash } : null;
}

export async function findPublicUserById(userId: string): Promise<PublicUser | null> {
  const { rows } = await getPool().query<UserJoinedRow>(
    `select u.id, u.email, u.full_name, u.created_at,
            p.age_group, p.baseline_sleep_hours, p.baseline_caffeine_cups,
            p.default_activity_context, p.exercise_frequency, p.primary_goal
     from public.users u
     left join public.user_profiles p on p.user_id = u.id
     where u.id = $1
     limit 1`,
    [userId],
  );

  return rows[0] ? toPublicUser(rows[0]) : null;
}

export async function upsertUserProfile(
  userId: string,
  profile: UserBaselineProfile,
): Promise<UserBaselineProfile> {
  const { rows } = await getPool().query<{
    age_group: AgeGroup;
    baseline_sleep_hours: string | number;
    baseline_caffeine_cups: number;
    default_activity_context: ActivityContext;
    exercise_frequency: ExerciseFrequency;
    primary_goal: PrimaryGoal;
  }>(
    `insert into public.user_profiles (
       user_id, age_group, baseline_sleep_hours, baseline_caffeine_cups,
       default_activity_context, exercise_frequency, primary_goal, updated_at
     )
     values ($1, $2, $3, $4, $5, $6, $7, now())
     on conflict (user_id) do update set
       age_group = excluded.age_group,
       baseline_sleep_hours = excluded.baseline_sleep_hours,
       baseline_caffeine_cups = excluded.baseline_caffeine_cups,
       default_activity_context = excluded.default_activity_context,
       exercise_frequency = excluded.exercise_frequency,
       primary_goal = excluded.primary_goal,
       updated_at = now()
     returning age_group, baseline_sleep_hours, baseline_caffeine_cups,
               default_activity_context, exercise_frequency, primary_goal`,
    [
      userId,
      profile.age_group,
      profile.baseline_sleep_hours,
      profile.baseline_caffeine_cups,
      profile.default_activity_context,
      profile.exercise_frequency,
      profile.primary_goal,
    ],
  );

  const row = rows[0];
  return {
    age_group: row.age_group,
    baseline_sleep_hours: Number(row.baseline_sleep_hours),
    baseline_caffeine_cups: Number(row.baseline_caffeine_cups),
    default_activity_context: row.default_activity_context,
    exercise_frequency: row.exercise_frequency,
    primary_goal: row.primary_goal,
  };
}

export async function deleteUser(userId: string): Promise<void> {
  await getPool().query('delete from public.users where id = $1', [userId]);
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === '23505';
}
