import { generateDishes } from "@/lib/engine/dishes";
import type {
  MealFeedback,
  MealType,
  Recipe,
  UserPreferences,
} from "@/lib/domain/types";

/* Score d'affinité d'une recette avec les préférences.
   Plus c'est haut, plus la recette correspond à ses goûts.
   Aucune notion de "bon/mauvais aliment" — uniquement de préférence. */

export function recipeScore(
  recipe: Recipe,
  prefs: UserPreferences,
  feedbacks: MealFeedback[] = [],
): number {
  let score = 0;

  const ids = recipe.ingredients.map((i) => i.ingredientId);

  // Ingrédients aimés présents → bonus
  score += ids.filter((id) => prefs.aimes.includes(id)).length * 3;

  // Cuisine préférée → bonus
  if (prefs.cuisinesPreferees.includes(recipe.cuisine)) score += 2;

  // Temps de cuisine compatible → léger bonus
  if (typeof prefs.tempsCuisinePref === "number") {
    if (recipe.tempsPrepMin <= prefs.tempsCuisinePref) score += 1;
  }

  // Retours passés → on privilégie ce qu'elle a aimé / veut refaire
  const fbs = feedbacks.filter((f) => f.recipeId === recipe.id);
  for (const f of fbs) {
    if (f.aime) score += 2;
    if (f.refaire) score += 2;
    if (f.aime === false) score -= 3;
    if (f.satiete === "encore-faim") score -= 1;
  }

  return score;
}

/** Recette compatible avec ses goûts (pas d'aliment détesté). */
export function isAllowed(recipe: Recipe, prefs: UserPreferences): boolean {
  if (prefs.nonAimes.length === 0) return true;
  return !recipe.ingredients.some((i) =>
    prefs.nonAimes.includes(i.ingredientId),
  );
}

/** Recettes proposées pour un créneau, triées par affinité décroissante. */
export function suggestForType(
  type: MealType,
  prefs: UserPreferences,
  feedbacks: MealFeedback[] = [],
): Recipe[] {
  return generateDishes(prefs)
    .filter((r) => r.types.includes(type) && isAllowed(r, prefs))
    .map((r) => ({ r, s: recipeScore(r, prefs, feedbacks) }))
    .sort((a, b) => b.s - a.s)
    .map((x) => x.r);
}

/** Tous les plats construits à partir des goûts (tous créneaux), triés. */
export function suggestAll(
  prefs: UserPreferences,
  feedbacks: MealFeedback[] = [],
): Recipe[] {
  return generateDishes(prefs)
    .filter((r) => isAllowed(r, prefs))
    .map((r) => ({ r, s: recipeScore(r, prefs, feedbacks) }))
    .sort((a, b) => b.s - a.s)
    .map((x) => x.r);
}
