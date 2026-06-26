import { getDish } from "@/lib/engine/dishes";
import { INGREDIENT_BY_ID } from "@/lib/content/ingredients";
import type { Recipe, WeekInsight, WeeklyPlan } from "@/lib/domain/types";

/* Détection douce d'une semaine trop restrictive.
   Jamais "erreur" : on observe, on rassure, on propose d'enrichir. */

function recipesOf(plan: WeeklyPlan): Recipe[] {
  const out: Recipe[] = [];
  for (const jour of plan.jours) {
    for (const meal of Object.values(jour.repas)) {
      if (!meal) continue;
      const r = getDish(meal.recipeId);
      if (r) out.push(r);
    }
  }
  return out;
}

function hasCategory(recipe: Recipe, categorie: string): boolean {
  return recipe.ingredients.some(
    (i) => INGREDIENT_BY_ID[i.ingredientId]?.categorie === categorie,
  );
}

/**
 * Renvoie un constat principal sur la semaine.
 * - attention-douce : la semaine paraît trop légère/restrictive
 * - rassurant : tout semble équilibré
 */
export function weekInsight(plan: WeeklyPlan): WeekInsight | null {
  const recipes = recipesOf(plan);
  if (recipes.length < 3) return null; // pas assez de données

  const total = recipes.length;
  const tresLegers = recipes.filter((r) => r.satiete === 1).length;
  const avecFeculent = recipes.filter((r) => hasCategory(r, "glucide")).length;
  const avecProteine = recipes.filter((r) =>
    hasCategory(r, "proteine"),
  ).length;
  const avecPlaisir = recipes.filter(
    (r) => r.tags.includes("plaisir") || hasCategory(r, "plaisir"),
  ).length;
  const cuisinesDistinctes = new Set(recipes.map((r) => r.cuisine)).size;

  // ---- Signal 1 : trop de repas très légers / peu de féculents ----
  if (tresLegers / total > 0.5 || avecFeculent / total < 0.4) {
    return {
      ton: "attention-douce",
      titre: "Cette semaine semble très légère",
      message:
        "Elle risque d'être un peu difficile à tenir et de favoriser les fringales. Tu veux ajouter quelque chose de plus rassasiant ?",
      suggestions: [
        { label: "Ajouter une portion de féculents", action: "ajouter-feculent" },
        { label: "Ajouter une collation douce", action: "ajouter-collation" },
        { label: "Ajouter un repas plaisir", action: "ajouter-plaisir" },
      ],
    };
  }

  // ---- Signal 2 : peu de protéines ----
  if (avecProteine / total < 0.4) {
    return {
      ton: "attention-douce",
      titre: "Un peu plus de protéines t'aiderait",
      message:
        "Les protéines aident à bien caler. En ajouter rendrait la semaine plus rassasiante.",
      suggestions: [
        { label: "Ajouter une source de protéines", action: "ajouter-proteine" },
      ],
    };
  }

  // ---- Signal 3 : aucun repas plaisir ----
  if (avecPlaisir === 0) {
    return {
      ton: "encourageant",
      titre: "Et si tu prévoyais un repas plaisir ?",
      message:
        "Un repas plaisir prévu fait partie de l'équilibre. Il aide souvent à mieux tenir le reste de la semaine.",
      suggestions: [
        { label: "Ajouter un repas plaisir", action: "ajouter-plaisir" },
      ],
    };
  }

  // ---- Signal 4 : peu de variété ----
  if (cuisinesDistinctes <= 2 && total >= 6) {
    return {
      ton: "encourageant",
      titre: "On pourrait varier un peu plus",
      message:
        "La semaine tourne autour de quelques styles seulement. Plus de variété rend les repas plus agréables.",
      suggestions: [{ label: "Varier les recettes", action: "plus-de-variete" }],
    };
  }

  // ---- Tout va bien ----
  return {
    ton: "rassurant",
    titre: "Belle semaine, bien équilibrée 🌿",
    message:
      "Variée, rassasiante et réaliste. C'est exactement ce genre de semaine qui tient dans la durée.",
  };
}
