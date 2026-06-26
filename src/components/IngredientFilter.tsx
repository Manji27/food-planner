"use client";

import { useMemo } from "react";
import { INGREDIENT_BY_ID } from "@/lib/content/ingredients";
import type { IngredientCategory, Recipe } from "@/lib/domain/types";
import { cn } from "@/components/ui";

const CAT_ORDER: IngredientCategory[] = [
  "proteine",
  "glucide",
  "legume",
  "lipide",
  "plaisir",
];

/** Aliments présents dans une liste de plats, triés par catégorie. */
export function ingredientsInDishes(dishes: Recipe[]): string[] {
  const ids = new Set<string>();
  for (const d of dishes)
    for (const ing of d.ingredients) ids.add(ing.ingredientId);
  return [...ids].sort((a, b) => {
    const ca = CAT_ORDER.indexOf(INGREDIENT_BY_ID[a]?.categorie ?? "plaisir");
    const cb = CAT_ORDER.indexOf(INGREDIENT_BY_ID[b]?.categorie ?? "plaisir");
    return ca - cb || a.localeCompare(b);
  });
}

/** Un plat contient-il tous les aliments filtrés ? */
export function matchesIngredients(recipe: Recipe, filter: string[]): boolean {
  if (filter.length === 0) return true;
  const ids = recipe.ingredients.map((i) => i.ingredientId);
  return filter.every((f) => ids.includes(f));
}

export function IngredientFilter({
  available,
  selected,
  onToggle,
  onClear,
}: {
  available: string[];
  selected: string[];
  onToggle: (id: string) => void;
  onClear: () => void;
}) {
  const items = useMemo(
    () => available.filter((id) => INGREDIENT_BY_ID[id]),
    [available],
  );
  if (items.length === 0) return null;

  return (
    <div className="mb-5">
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="text-xs uppercase tracking-wide text-ink-faint">
          Filtrer par aliment
        </span>
        {selected.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="text-xs text-sage-700 hover:underline"
          >
            Tout afficher
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((id) => {
          const ing = INGREDIENT_BY_ID[id]!;
          const active = selected.includes(id);
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors",
                active
                  ? "border-clay-500 bg-clay-100 text-clay-600"
                  : "border-line bg-card text-ink-soft hover:border-clay-300",
              )}
            >
              {ing.emoji && <span aria-hidden>{ing.emoji}</span>}
              {ing.nom}
            </button>
          );
        })}
      </div>
    </div>
  );
}
