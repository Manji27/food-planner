import { getDish } from "@/lib/engine/dishes";
import type {
  MealFeedback,
  MealType,
  Recipe,
  UserPreferences,
  WeeklyPlan,
} from "@/lib/domain/types";
import { weekDates, weekId } from "@/lib/engine/dates";
import { suggestForType } from "@/lib/engine/suggest";

/** Squelette de semaine vide (aucun repas), à composer à la main. */
export function emptyWeek(ref: Date = new Date()): WeeklyPlan {
  return {
    id: `plan-${weekId(ref)}`,
    semaine: weekId(ref),
    jours: weekDates(ref).map((date) => ({ date, repas: {} })),
    updatedAt: "",
  };
}

/* Génération / remplissage de la semaine.
   Objectif central : la VARIÉTÉ. On évite de répéter la même
   protéine, le même féculent, la même cuisine ou la même texture
   d'un jour à l'autre. Les repas verrouillés ne bougent jamais. */

/** Empreinte d'une recette pour mesurer la répétition. */
function fingerprint(recipe: Recipe): {
  cuisine: string;
  texture: string;
  ingredients: Set<string>;
} {
  return {
    cuisine: recipe.cuisine,
    texture: recipe.texture,
    ingredients: new Set(recipe.ingredients.map((i) => i.ingredientId)),
  };
}

/** Pénalité de répétition vs les recettes déjà placées sur la semaine. */
function repetitionPenalty(
  candidate: Recipe,
  placed: Recipe[],
): number {
  const c = fingerprint(candidate);
  let penalty = 0;
  for (const p of placed) {
    const f = fingerprint(p);
    if (f.cuisine === c.cuisine) penalty += 2;
    if (f.texture === c.texture) penalty += 1;
    // ingrédients structurants partagés (protéine/féculent surtout)
    let shared = 0;
    for (const id of c.ingredients) if (f.ingredients.has(id)) shared++;
    penalty += shared;
    // même recette exacte = très pénalisé
    if (p.id === candidate.id) penalty += 8;
  }
  return penalty;
}

/** Choix pseudo-aléatoire déterministe parmi un top-N (variété perçue). */
function pickVaried(
  candidates: { r: Recipe; net: number }[],
  seed: number,
): Recipe | null {
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => b.net - a.net);
  const topN = candidates.slice(0, Math.min(4, candidates.length));
  return topN[seed % topN.length].r;
}

interface GenerateOptions {
  prefs: UserPreferences;
  feedbacks?: MealFeedback[];
  /** Plan existant à compléter (les verrous sont conservés). */
  base?: WeeklyPlan | null;
  ref?: Date;
  /** Graine pour varier les tirages (ex: incrémentée à chaque régénération). */
  seed?: number;
}

/** Génère une semaine complète (ou complète un plan existant). */
export function generateWeek({
  prefs,
  feedbacks = [],
  base = null,
  ref = new Date(),
  seed = 0,
}: GenerateOptions): WeeklyPlan {
  const dates = weekDates(ref);
  const types = prefs.repasAPlanifier;

  // Pool de candidats par créneau, déjà triés par affinité.
  const pools: Record<string, Recipe[]> = {};
  for (const t of types) pools[t] = suggestForType(t, prefs, feedbacks);

  const placed: Recipe[] = [];
  const jours = dates.map((date, dayIdx) => {
    const baseDay = base?.jours.find((j) => j.date === date);
    const repas: Record<string, { recipeId: string; verrouille?: boolean }> =
      {};

    for (const type of types) {
      const existing = baseDay?.repas[type];
      // Conserver les repas verrouillés tels quels.
      if (existing?.verrouille) {
        repas[type] = existing;
        const r = getDish(existing.recipeId);
        if (r) placed.push(r);
        continue;
      }

      const pool = pools[type] ?? [];
      const scored = pool.map((r, i) => ({
        r,
        // affinité approximée par le rang dans le pool trié + anti-répétition
        net: (pool.length - i) - repetitionPenalty(r, placed),
      }));

      const choice = pickVaried(scored, seed + dayIdx * 3 + type.length);
      if (choice) {
        repas[type] = { recipeId: choice.id };
        placed.push(choice);
      }
    }

    return { date, repas: repas as never };
  });

  return {
    id: base?.id ?? `plan-${weekId(ref)}`,
    semaine: weekId(ref),
    jours,
    updatedAt: "",
  };
}

/**
 * Construit la semaine à partir des plats que l'utilisatrice a choisis.
 * Pour chaque créneau : on pioche en priorité dans ses plats sélectionnés
 * (compatibles avec ce créneau), en évitant les répétitions. Si elle n'a
 * sélectionné aucun plat pour un créneau, on complète en douceur avec des
 * suggestions adaptées à ses goûts (la semaine reste complète).
 */
export function buildWeekFromSelection(
  selectedIds: string[],
  prefs: UserPreferences,
  feedbacks: MealFeedback[] = [],
  ref: Date = new Date(),
  seed = 0,
): WeeklyPlan {
  const dates = weekDates(ref);
  const types = prefs.repasAPlanifier;

  const selectedRecipes = selectedIds
    .map((id) => getDish(id))
    .filter(Boolean) as Recipe[];

  // Pool par créneau : les plats choisis EN PRIORITÉ (placés en tête, donc
  // mieux notés), puis des suggestions adaptées à ses goûts pour compléter et
  // garder de la variété (éviter le même plat tous les jours quand elle n'en a
  // choisi que quelques-uns).
  const pools: Record<string, Recipe[]> = {};
  for (const t of types) {
    const chosen = selectedRecipes.filter((r) => r.types.includes(t));
    const chosenIds = new Set(chosen.map((r) => r.id));
    const suggestions = suggestForType(t, prefs, feedbacks).filter(
      (r) => !chosenIds.has(r.id),
    );
    pools[t] = [...chosen, ...suggestions];
  }

  const placed: Recipe[] = [];
  const jours = dates.map((date, dayIdx) => {
    const repas: Record<string, { recipeId: string; verrouille?: boolean }> =
      {};
    for (const type of types) {
      const pool = pools[type] ?? [];
      const scored = pool.map((r, i) => ({
        r,
        net: pool.length - i - repetitionPenalty(r, placed),
      }));
      const choice = pickVaried(scored, seed + dayIdx * 3 + type.length);
      if (choice) {
        repas[type] = { recipeId: choice.id };
        placed.push(choice);
      }
    }
    return { date, repas: repas as never };
  });

  return {
    id: `plan-${weekId(ref)}`,
    semaine: weekId(ref),
    jours,
    updatedAt: "",
  };
}

/** Régénère un seul créneau, en évitant la recette actuelle et les répétitions. */
export function regenerateMeal(
  plan: WeeklyPlan,
  date: string,
  type: MealType,
  prefs: UserPreferences,
  feedbacks: MealFeedback[] = [],
  seed = 0,
): WeeklyPlan {
  const placed: Recipe[] = [];
  for (const j of plan.jours) {
    for (const t of Object.keys(j.repas) as MealType[]) {
      if (j.date === date && t === type) continue;
      const id = j.repas[t]?.recipeId;
      const r = id ? getDish(id) : undefined;
      if (r) placed.push(r);
    }
  }

  const current = plan.jours.find((j) => j.date === date)?.repas[type]?.recipeId;
  const pool = suggestForType(type, prefs, feedbacks).filter(
    (r) => r.id !== current,
  );
  const scored = pool.map((r, i) => ({
    r,
    net: pool.length - i - repetitionPenalty(r, placed),
  }));
  const choice = pickVaried(scored, seed);
  if (!choice) return plan;

  return {
    ...plan,
    jours: plan.jours.map((j) =>
      j.date === date
        ? { ...j, repas: { ...j.repas, [type]: { recipeId: choice.id } } }
        : j,
    ),
  };
}
