"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { Button, cn } from "@/components/ui";
import { RecipeCard } from "@/components/RecipeCard";
import { SwipeDeck } from "@/components/SwipeDeck";
import { MealIcon } from "@/components/FoodIcon";
import {
  IngredientFilter,
  ingredientsInDishes,
  matchesIngredients,
} from "@/components/IngredientFilter";
import { useStore } from "@/lib/store";
import { useMarie } from "@/lib/marie/MarieProvider";
import { MARIE_WEEK_BUILT, pick } from "@/lib/marie/messages";
import { suggestForType } from "@/lib/engine/suggest";
import { discoverDishes } from "@/lib/engine/dishes";
import {
  MEAL_TYPE_ORDER,
  type MealType,
  type Recipe,
} from "@/lib/domain/types";

const PLURAL: Record<MealType, string> = {
  "petit-dejeuner": "petits-déjeuners",
  dejeuner: "déjeuners",
  diner: "dîners",
};

const PER_STEP = 6; // on n'affiche que quelques plats au départ (mobile)

export default function ComposerPage() {
  const router = useRouter();
  const { ready, prefs, feedbacks, buildWeek } = useStore();
  const { say, playUi } = useMarie();

  const types = prefs.repasAPlanifier.length
    ? prefs.repasAPlanifier
    : MEAL_TYPE_ORDER;

  const [stepIndex, setStepIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [filterIngredients, setFilterIngredients] = useState<string[]>([]);
  const [showFilter, setShowFilter] = useState(false);
  const [showDiscover, setShowDiscover] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [mode, setMode] = useState<"swipe" | "grille">("swipe");

  const type = types[Math.min(stepIndex, types.length - 1)];
  const isLast = stepIndex === types.length - 1;

  const poolAll = useMemo(
    () => suggestForType(type, prefs, feedbacks),
    [type, prefs, feedbacks],
  );
  const available = useMemo(() => ingredientsInDishes(poolAll), [poolAll]);
  const pool = useMemo(
    () => poolAll.filter((r) => matchesIngredients(r, filterIngredients)),
    [poolAll, filterIngredients],
  );
  const discover = useMemo(
    () => discoverDishes(prefs).filter((r) => r.types.includes(type)),
    [prefs, type],
  );

  // Deck à swiper = plats + découvertes (dédupliqués), filtrés par aliment.
  const deckItems = useMemo(() => {
    const seen = new Set<string>();
    return [...pool, ...discover].filter((r) =>
      seen.has(r.id) ? false : (seen.add(r.id), true),
    );
  }, [pool, discover]);

  if (!ready) return <AppShell>{null}</AppShell>;

  const visible = expanded ? pool : pool.slice(0, PER_STEP);
  const selectedThisStep = pool.filter((r) => selected.includes(r.id)).length;

  const toggle = (id: string) => {
    playUi("choice");
    setSelected((p) =>
      p.includes(id) ? p.filter((x) => x !== id) : [...p, id],
    );
  };

  const resetStepUI = () => {
    setShowFilter(false);
    setShowDiscover(false);
    setExpanded(false);
    setFilterIngredients([]);
  };

  const goNext = () => {
    playUi("selector");
    if (!isLast) {
      setStepIndex((i) => i + 1);
      resetStepUI();
      window.scrollTo({ top: 0 });
      return;
    }
    buildWeek(selected);
    playUi("add");
    say(pick(MARIE_WEEK_BUILT, selected.length));
    router.push("/semaine");
  };

  const goBack = () => {
    playUi("selector");
    setStepIndex((i) => Math.max(0, i - 1));
    resetStepUI();
    window.scrollTo({ top: 0 });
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
      {/* Progression */}
      <div className="mb-4 flex items-center gap-2">
        {types.map((t, i) => (
          <span
            key={t}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors",
              i <= stepIndex ? "bg-sage-500" : "bg-sand",
            )}
          />
        ))}
      </div>

      {/* En-tête d'étape */}
      <header className="mb-4 flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center">
          <MealIcon type={type} size={44} />
        </span>
        <div>
          <p className="text-xs uppercase tracking-wide text-ink-faint">
            Étape {stepIndex + 1} sur {types.length}
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-extrabold leading-tight text-ink">
            Tes {PLURAL[type]}
          </h1>
        </div>
      </header>

      <p className="mb-3 text-sm leading-relaxed text-ink-soft">
        {mode === "swipe"
          ? "Garde ce qui te plaît (cœur), passe le reste (✕) — je remplis la semaine avec."
          : "Touche ceux qui te plaisent 🌿 je remplirai la semaine avec."}
      </p>

      {/* Bascule Swiper / Grille */}
      <div className="mb-4 inline-flex rounded-full border border-line bg-card p-1 text-sm font-medium">
        <button
          type="button"
          onClick={() => setMode("swipe")}
          className={cn(
            "rounded-full px-4 py-1.5 transition-colors",
            mode === "swipe" ? "bg-sage-500 text-white" : "text-ink-soft",
          )}
        >
          🃏 Découvrir
        </button>
        <button
          type="button"
          onClick={() => setMode("grille")}
          className={cn(
            "rounded-full px-4 py-1.5 transition-colors",
            mode === "grille" ? "bg-sage-500 text-white" : "text-ink-soft",
          )}
        >
          ▦ Grille
        </button>
      </div>

      {/* Filtre par aliment (repliable) */}
      {available.length > 0 && (
        <div className="mb-4">
          <button
            type="button"
            onClick={() => setShowFilter((s) => !s)}
            className="text-sm font-medium text-sage-700"
          >
            {showFilter ? "− Masquer le filtre" : "🔎 Filtrer par aliment"}
          </button>
          {showFilter && (
            <div className="mt-2">
              <IngredientFilter
                available={available}
                selected={filterIngredients}
                onToggle={(id) =>
                  setFilterIngredients((p) =>
                    p.includes(id) ? p.filter((x) => x !== id) : [...p, id],
                  )
                }
                onClear={() => setFilterIngredients([])}
              />
            </div>
          )}
        </div>
      )}

      {/* Mode SWIPE : deck à la Animal Crossing */}
      {mode === "swipe" && (
        <SwipeDeck
          key={`${type}-${filterIngredients.join(",")}`}
          items={deckItems}
          onDecision={(r, liked) => {
            if (liked) {
              playUi("choice");
              setSelected((p) => (p.includes(r.id) ? p : [...p, r.id]));
            }
          }}
        />
      )}

      {/* Mode GRILLE : sélection rapide */}
      {mode === "grille" &&
        (pool.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {visible.map(renderCard)}
            </div>
            {!expanded && pool.length > PER_STEP && (
              <button
                type="button"
                onClick={() => setExpanded(true)}
                className="mt-4 w-full rounded-full border border-line bg-card py-3 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
              >
                Voir plus de plats ({pool.length - PER_STEP})
              </button>
            )}
            {discover.length > 0 && (
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => setShowDiscover((s) => !s)}
                  className="text-sm font-medium text-sage-700"
                >
                  {showDiscover
                    ? "− Masquer les autres recettes"
                    : "✨ Voir d'autres recettes (découvrir)"}
                </button>
                {showDiscover && (
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {discover.map(renderCard)}
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <p className="rounded-2xl bg-sand/60 p-4 text-sm text-ink-soft">
            Pas encore d&apos;idée pour ce repas avec tes aliments. Tu peux
            passer cette étape — je m&apos;en occuperai 🌿
          </p>
        ))}

      {/* Mode swipe : nav compacte sous le deck (la barre fixe gênerait les boutons) */}
      {mode === "swipe" && (
        <div className="mt-6 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={goBack}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium text-ink-soft",
              stepIndex === 0 && "invisible",
            )}
          >
            ← Retour
          </button>
          <button
            type="button"
            onClick={goNext}
            className="rounded-full bg-sage-500 px-5 py-3 text-sm font-bold text-white shadow-[var(--shadow-soft)]"
          >
            {isLast
              ? `Construire ma semaine${selected.length ? ` (${selected.length})` : ""}`
              : `Continuer${selectedThisStep ? ` (${selectedThisStep})` : ""} →`}
          </button>
        </div>
      )}

      <div className="h-28" />

      {/* Barre d'action fixe (mode grille) */}
      {mode === "grille" && (
        <div className="fixed inset-x-0 bottom-[92px] z-10 px-5">
          <div className="mx-auto flex max-w-2xl items-center gap-2">
            {stepIndex > 0 && (
              <Button
                variant="outline"
                onClick={goBack}
                className="bg-card shadow-[var(--shadow-soft)]"
              >
                Retour
              </Button>
            )}
            <button
              type="button"
              onClick={goNext}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-sage-500 px-5 py-4 text-sm font-bold text-white shadow-[var(--shadow-lift)] transition-colors hover:bg-sage-600"
            >
              {isLast
                ? `Construire ma semaine${selected.length ? ` (${selected.length})` : ""}`
                : `Continuer${selectedThisStep ? ` (${selectedThisStep})` : ""} →`}
            </button>
          </div>
        </div>
      )}
    </AppShell>
  );
}
