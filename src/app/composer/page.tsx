"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { useMarie } from "@/lib/marie/MarieProvider";
import { MARIE_WEEK_BUILT, pick } from "@/lib/marie/messages";
import { suggestAll } from "@/lib/engine/suggest";
import { discoverDishes } from "@/lib/engine/dishes";
import type { Recipe } from "@/lib/domain/types";
import {
  MEAL_TYPE_LABELS,
  MEAL_TYPE_ORDER,
  type MealType,
} from "@/lib/domain/types";

export default function ComposerPage() {
  const router = useRouter();
  const { ready, prefs, feedbacks, buildWeek } = useStore();
  const { say, playUi } = useMarie();

  const [selected, setSelected] = useState<string[]>([]);
  const [filterType, setFilterType] = useState<MealType | "tous">("tous");
  const [filterIngredients, setFilterIngredients] = useState<string[]>([]);

  // Liste maître de tous les plats possibles (avant filtres).
  const allDishes = useMemo(
    () => suggestAll(prefs, feedbacks),
    [prefs, feedbacks],
  );

  // Aliments réellement présents dans les plats → puces de filtre.
  const availableIngredients = useMemo(
    () => ingredientsInDishes(allDishes),
    [allDishes],
  );

  // Plats affichés = filtre par repas ET par aliments.
  const recipes = useMemo(() => {
    return allDishes.filter((r) => {
      if (filterType !== "tous" && !r.types.includes(filterType)) return false;
      return matchesIngredients(r, filterIngredients);
    });
  }, [allDishes, filterType, filterIngredients]);

  const discover = useMemo(() => {
    let d = discoverDishes(prefs);
    if (filterType !== "tous") d = d.filter((r) => r.types.includes(filterType));
    return d;
  }, [prefs, filterType]);

  if (!ready) return <AppShell>{null}</AppShell>;

  const toggle = (id: string) => {
    playUi("choice");
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleIngredient = (id: string) =>
    setFilterIngredients((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const construire = () => {
    buildWeek(selected);
    playUi("add");
    say(pick(MARIE_WEEK_BUILT, selected.length));
    router.push("/semaine");
  };

  const renderCard = (r: Recipe) => (
    <div key={r.id} className="relative">
      <RecipeCard
        recipe={r}
        onClick={() => toggle(r.id)}
        selected={selected.includes(r.id)}
      />
      {selected.includes(r.id) && (
        <span
          aria-hidden
          className="pointer-events-none absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-sage-500 text-xs text-white shadow-[var(--shadow-soft)]"
        >
          ✓
        </span>
      )}
      <Link
        href={`/recettes/${r.id}`}
        className="mt-1.5 block text-center text-xs font-medium text-sage-700 hover:underline"
      >
        Voir le plat →
      </Link>
    </div>
  );

  return (
    <AppShell>
      <PageHeader
        title="Choisis tes plats"
        subtitle="Voici des plats construits à partir de tes goûts. Sélectionne ceux qui te plaisent, et on bâtit ta semaine avec."
      />

      {/* Filtre par repas */}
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

      {/* Filtre par aliment */}
      <IngredientFilter
        available={availableIngredients}
        selected={filterIngredients}
        onToggle={toggleIngredient}
        onClear={() => setFilterIngredients([])}
      />

      {selected.length === 0 && filterIngredients.length === 0 && (
        <div className="mb-5">
          <GentleNote ton="encourageant">
            Touche les plats qui te font envie 🌿 Pas besoin d&apos;en choisir
            beaucoup : on complétera le reste de la semaine pour toi.
          </GentleNote>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {recipes.map(renderCard)}
      </div>

      {recipes.length === 0 && (
        <p className="mt-6 text-center text-sm text-ink-soft">
          Aucun plat avec ce filtre. Essaie un autre aliment 🌿
        </p>
      )}

      {/* Découverte : des recettes hors préférences pour changer */}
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

      <div className="h-24" />

      {/* Barre d'action fixe au-dessus de la navigation */}
      <div className="fixed inset-x-0 bottom-[68px] z-10 px-5">
        <div className="mx-auto max-w-2xl">
          <button
            type="button"
            onClick={construire}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-sage-500 px-5 py-4 text-sm font-medium text-white shadow-[var(--shadow-lift)] transition-colors hover:bg-sage-600"
          >
            {selected.length > 0
              ? `Construire ma semaine avec ${selected.length} plat${selected.length > 1 ? "s" : ""}`
              : "Construire ma semaine pour moi"}
          </button>
        </div>
      </div>
    </AppShell>
  );
}
