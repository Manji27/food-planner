"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Chip, GentleNote, SectionTitle } from "@/components/ui";
import { RecipeCard } from "@/components/RecipeCard";
import { MealIcon } from "@/components/FoodIcon";
import {
  IngredientFilter,
  ingredientsInDishes,
  matchesIngredients,
} from "@/components/IngredientFilter";
import { useStore } from "@/lib/store";
import { suggestAll } from "@/lib/engine/suggest";
import { generateDishes, discoverDishes } from "@/lib/engine/dishes";
import type { Recipe } from "@/lib/domain/types";
import {
  MEAL_TYPE_LABELS,
  MEAL_TYPE_ORDER,
  type MealType,
} from "@/lib/domain/types";
import { labelJour } from "@/lib/engine/dates";

function RecettesInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { prefs, feedbacks, setMeal } = useStore();

  const slot = params.get("slot"); // "date|type" en mode sélection
  const [date, slotType] = slot ? slot.split("|") : [null, null];
  const selectionMode = !!slot && !!slotType;

  const [filterType, setFilterType] = useState<MealType | "tous">(
    (slotType as MealType) ?? "tous",
  );
  const [filterIngredients, setFilterIngredients] = useState<string[]>([]);

  // Plats du bon créneau (mode sélection) ou tous, triés par affinité.
  const pool = useMemo(() => {
    const ranked = suggestAll(prefs, feedbacks);
    return selectionMode
      ? ranked.filter((r) => r.types.includes(slotType as MealType))
      : ranked;
  }, [prefs, feedbacks, selectionMode, slotType]);

  const availableIngredients = useMemo(
    () => ingredientsInDishes(pool),
    [pool],
  );

  const recipes = useMemo(() => {
    return pool.filter((r) => {
      if (filterType !== "tous" && !r.types.includes(filterType)) return false;
      return matchesIngredients(r, filterIngredients);
    });
  }, [pool, filterType, filterIngredients]);

  const allMatch = useMemo(() => generateDishes(prefs).length, [prefs]);

  const discover = useMemo(() => {
    const t = selectionMode ? (slotType as MealType) : filterType;
    let d = discoverDishes(prefs);
    if (t && t !== "tous") d = d.filter((r) => r.types.includes(t));
    return d;
  }, [prefs, selectionMode, slotType, filterType]);

  const toggleIngredient = (id: string) =>
    setFilterIngredients((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const handlePick = (recipeId: string) => {
    if (selectionMode && date && slotType) {
      setMeal(date, slotType as MealType, recipeId);
      router.push("/semaine");
    }
  };

  const renderCard = (r: Recipe) =>
    selectionMode ? (
      <div key={r.id}>
        <RecipeCard recipe={r} onClick={() => handlePick(r.id)} />
        <Link
          href={`/recettes/${r.id}`}
          className="mt-1.5 block text-center text-xs font-medium text-sage-700 hover:underline"
        >
          Voir le plat →
        </Link>
      </div>
    ) : (
      <RecipeCard key={r.id} recipe={r} href={`/recettes/${r.id}`} />
    );

  return (
    <AppShell>
      {selectionMode ? (
        <PageHeader
          back="/semaine"
          title={`${MEAL_TYPE_LABELS[slotType as MealType]} — ${labelJour(date!)}`}
          subtitle="Choisis la recette qui te fait envie. Tu pourras la changer quand tu veux."
        />
      ) : (
        <PageHeader
          title="Recettes"
          subtitle="Des idées construites autour de tes goûts. Tape une recette pour voir les détails."
        />
      )}

      {!selectionMode && (
        <div className="mb-3 flex flex-wrap gap-2">
          <Chip
            selected={filterType === "tous"}
            onClick={() => setFilterType("tous")}
          >
            Tous
          </Chip>
          {MEAL_TYPE_ORDER.map((t) => (
            <Chip
              key={t}
              selected={filterType === t}
              onClick={() => setFilterType(t)}
            >
              <MealIcon type={t} size={18} />
              {MEAL_TYPE_LABELS[t]}
            </Chip>
          ))}
        </div>
      )}

      <IngredientFilter
        available={availableIngredients}
        selected={filterIngredients}
        onToggle={toggleIngredient}
        onClear={() => setFilterIngredients([])}
      />

      {prefs.aimes.length === 0 && (
        <div className="mb-5">
          <GentleNote ton="encourageant" title="Choisis d'abord tes aliments">
            Les plats sont construits uniquement avec les aliments que tu
            choisis. Fais un tour par la sélection et ils apparaîtront ici 🌿
          </GentleNote>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {recipes.map(renderCard)}
      </div>

      {recipes.length === 0 && (
        <p className="mt-6 text-center text-sm text-ink-soft">
          Aucune recette ne correspond pour l&apos;instant. Essaie un autre
          filtre 🌿
        </p>
      )}

      <p className="mt-6 text-center text-xs text-ink-faint">
        {allMatch} recettes correspondent à tes goûts.
      </p>

      {/* Découverte : des classiques hors préférences */}
      {discover.length > 0 && (
        <div className="mt-10">
          <SectionTitle hint="Pour changer ou découvrir, même hors de tes préférences.">
            Voir d&apos;autres recettes
          </SectionTitle>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {discover.map(renderCard)}
          </div>
        </div>
      )}
    </AppShell>
  );
}

export default function RecettesPage() {
  return (
    <Suspense fallback={<AppShell>{null}</AppShell>}>
      <RecettesInner />
    </Suspense>
  );
}
