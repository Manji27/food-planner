"use client";

import Link from "next/link";
import { useMemo } from "react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Button, Card, cn } from "@/components/ui";
import { useStore } from "@/lib/store";
import { getDish } from "@/lib/engine/dishes";
import {
  MEAL_TYPE_LABELS,
  MEAL_TYPE_ORDER,
  type MealType,
} from "@/lib/domain/types";
import { JOURS_FR, weekDates } from "@/lib/engine/dates";

export default function SemainePage() {
  const { ready, prefs, plan, generate, regenerate, toggleLock, removeMeal } =
    useStore();

  const dates = useMemo(() => weekDates(), []);

  if (!ready) return <AppShell>{null}</AppShell>;

  const types = prefs.repasAPlanifier.length
    ? prefs.repasAPlanifier
    : MEAL_TYPE_ORDER;

  const hasAnyMeal =
    !!plan && plan.jours.some((j) => Object.keys(j.repas).length > 0);

  return (
    <AppShell>
      <PageHeader
        title="Ma semaine"
        subtitle="Compose tes repas ou laisse l'app t'en proposer. Tu gardes la main sur tout."
      />

      {!hasAnyMeal && (
        <div className="mb-5 flex flex-col gap-2">
          <Link
            href="/composer"
            className="inline-flex items-center justify-center rounded-full bg-sage-500 px-4 py-3 text-sm font-bold text-white shadow-[var(--shadow-soft)] transition-colors hover:bg-sage-600"
          >
            Choisir mes plats
          </Link>
          <Button variant="soft" onClick={() => generate()} className="w-full">
            ✨ Ou laisse l&apos;app me proposer une semaine
          </Button>
        </div>
      )}

      <div className="space-y-5">
        {dates.map((date, i) => (
          <div key={date}>
            <h2 className="mb-2 px-1 font-[family-name:var(--font-display)] text-lg text-ink">
              {JOURS_FR[i]}
            </h2>
            <div className="space-y-2">
              {types.map((type) => {
                const meal = plan?.jours.find((j) => j.date === date)?.repas[
                  type as MealType
                ];
                const recipe = meal ? getDish(meal.recipeId) : undefined;
                return (
                  <SlotRow
                    key={type}
                    date={date}
                    type={type as MealType}
                    recipeNom={recipe?.nom}
                    recipeId={recipe?.id}
                    tempsPrepMin={recipe?.tempsPrepMin}
                    verrouille={meal?.verrouille}
                    onRegenerate={() => regenerate(date, type as MealType)}
                    onLock={() => toggleLock(date, type as MealType)}
                    onRemove={() => removeMeal(date, type as MealType)}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}

function SlotRow({
  date,
  type,
  recipeNom,
  recipeId,
  tempsPrepMin,
  verrouille,
  onRegenerate,
  onLock,
  onRemove,
}: {
  date: string;
  type: MealType;
  recipeNom?: string;
  recipeId?: string;
  tempsPrepMin?: number;
  verrouille?: boolean;
  onRegenerate: () => void;
  onLock: () => void;
  onRemove: () => void;
}) {
  const pickHref = `/recettes?slot=${date}|${type}`;

  if (!recipeNom) {
    return (
      <Link
        href={pickHref}
        className="flex items-center gap-3 rounded-2xl border border-dashed border-line bg-card/50 p-3 text-sm text-ink-faint transition-colors hover:border-sage-300 hover:text-ink-soft"
      >
        <span className="w-24 shrink-0 text-xs uppercase tracking-wide text-ink-faint">
          {MEAL_TYPE_LABELS[type]}
        </span>
        <span>+ Ajouter un repas</span>
      </Link>
    );
  }

  return (
    <Card className="p-3">
      <div className="flex items-center gap-3">
        <span className="w-24 shrink-0 text-xs uppercase tracking-wide text-ink-faint">
          {MEAL_TYPE_LABELS[type]}
        </span>
        <Link href={`/recettes/${recipeId}`} className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink">{recipeNom}</p>
          {tempsPrepMin != null && (
            <p className="text-xs text-ink-soft">⏱ {tempsPrepMin} min</p>
          )}
        </Link>
        <div className="flex shrink-0 items-center gap-1">
          <IconBtn label="Verrouiller" active={verrouille} onClick={onLock}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icons/lock.png"
              alt=""
              aria-hidden
              className={cn("h-5 w-5", !verrouille && "opacity-40 grayscale")}
            />
          </IconBtn>
          {!verrouille && (
            <>
              <Link
                href={pickHref}
                aria-label="Modifier — choisir un autre plat"
                title="Modifier — choisir un autre plat"
                className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-sand"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icons/pencil.png" alt="" aria-hidden className="h-5 w-5" />
              </Link>
              <IconBtn label="Autre plat au hasard" onClick={onRegenerate}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/icons/regenerate.png"
                  alt=""
                  aria-hidden
                  className="h-5 w-5"
                />
              </IconBtn>
            </>
          )}
          <IconBtn label="Retirer" onClick={onRemove}>
            ✕
          </IconBtn>
        </div>
      </div>
    </Card>
  );
}

function IconBtn({
  children,
  label,
  active,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-full text-sm transition-colors hover:bg-sand",
        active && "bg-sage-50",
      )}
    >
      {children}
    </button>
  );
}
