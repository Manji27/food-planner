import type {
  MealFeedback,
  UserPreferences,
  WeeklyPlan,
} from "@/lib/domain/types";

/* ============================================================
   Couche d'accès aux données.
   Toute l'app passe par ce module — jamais par localStorage
   directement. Pour migrer vers Supabase plus tard, il suffira
   de réimplémenter ces fonctions (idéalement async).
   ============================================================ */

const PREFIX = "mon-assiette:";
const KEYS = {
  prefs: `${PREFIX}preferences`,
  plan: `${PREFIX}plan`,
  feedback: `${PREFIX}feedback`,
} as const;

function isBrowser(): boolean {
  return typeof window !== "undefined" && !!window.localStorage;
}

function read<T>(key: string): T | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota ou navigation privée — on échoue en silence, sans bloquer l'app */
  }
}

function nowIso(): string {
  return new Date().toISOString();
}

// ----------------------- Préférences -----------------------

export const DEFAULT_PREFERENCES: UserPreferences = {
  aimes: [],
  nonAimes: [],
  cuisinesPreferees: [],
  tempsCuisinePref: 15,
  repasAPlanifier: ["petit-dejeuner", "dejeuner", "diner"],
  onboardingFait: false,
  updatedAt: "",
};

export function getPreferences(): UserPreferences {
  return read<UserPreferences>(KEYS.prefs) ?? DEFAULT_PREFERENCES;
}

export function savePreferences(
  prefs: Omit<UserPreferences, "updatedAt">,
): UserPreferences {
  const next: UserPreferences = { ...prefs, updatedAt: nowIso() };
  write(KEYS.prefs, next);
  return next;
}

// ----------------------- Plan de la semaine -----------------------

export function getPlan(): WeeklyPlan | null {
  return read<WeeklyPlan>(KEYS.plan);
}

export function savePlan(plan: Omit<WeeklyPlan, "updatedAt">): WeeklyPlan {
  const next: WeeklyPlan = { ...plan, updatedAt: nowIso() };
  write(KEYS.plan, next);
  return next;
}

export function clearPlan(): void {
  if (isBrowser()) window.localStorage.removeItem(KEYS.plan);
}

// ----------------------- Retours sur les repas -----------------------

export function getFeedbacks(): MealFeedback[] {
  return read<MealFeedback[]>(KEYS.feedback) ?? [];
}

/** Enregistre/écrase le retour pour (recipeId, date). */
export function saveFeedback(
  fb: Omit<MealFeedback, "updatedAt">,
): MealFeedback[] {
  const all = getFeedbacks();
  const next: MealFeedback = { ...fb, updatedAt: nowIso() };
  const idx = all.findIndex(
    (f) => f.recipeId === fb.recipeId && f.date === fb.date,
  );
  if (idx >= 0) all[idx] = next;
  else all.push(next);
  write(KEYS.feedback, all);
  return all;
}

export function getFeedback(
  recipeId: string,
  date: string,
): MealFeedback | undefined {
  return getFeedbacks().find(
    (f) => f.recipeId === recipeId && f.date === date,
  );
}

// ----------------------- Réinitialisation -----------------------

export function resetAll(): void {
  if (!isBrowser()) return;
  Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
}
