import { INGREDIENT_BY_ID } from "@/lib/content/ingredients";
import { getDish } from "@/lib/engine/dishes";
import {
  CATEGORY_LABELS,
  type IngredientCategory,
  type ShoppingItem,
  type WeeklyPlan,
} from "@/lib/domain/types";

/* Construit la liste de courses à partir du plan, regroupée par catégorie.
   Les états "coché" sont gérés à part (UI), la liste elle-même est dérivée. */

const CATEGORY_ORDER: IngredientCategory[] = [
  "proteine",
  "glucide",
  "legume",
  "lipide",
  "plaisir",
];

export interface ShoppingGroup {
  categorie: IngredientCategory;
  label: string;
  items: ShoppingItem[];
}

export function buildShoppingList(
  plan: WeeklyPlan,
  checked: Record<string, boolean> = {},
): ShoppingGroup[] {
  const counts = new Map<string, number>();

  for (const jour of plan.jours) {
    for (const meal of Object.values(jour.repas)) {
      if (!meal) continue;
      const recipe = getDish(meal.recipeId);
      if (!recipe) continue;
      for (const ing of recipe.ingredients) {
        counts.set(ing.ingredientId, (counts.get(ing.ingredientId) ?? 0) + 1);
      }
    }
  }

  const groups: ShoppingGroup[] = CATEGORY_ORDER.map((categorie) => ({
    categorie,
    label: CATEGORY_LABELS[categorie],
    items: [] as ShoppingItem[],
  }));

  for (const [ingredientId, occurrences] of counts) {
    const ing = INGREDIENT_BY_ID[ingredientId];
    if (!ing) continue;
    const group = groups.find((g) => g.categorie === ing.categorie);
    if (!group) continue;
    group.items.push({
      ingredientId,
      nom: ing.nom,
      categorie: ing.categorie,
      occurrences,
      coche: !!checked[ingredientId],
    });
  }

  for (const g of groups) g.items.sort((a, b) => a.nom.localeCompare(b.nom));
  return groups.filter((g) => g.items.length > 0);
}
