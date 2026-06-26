"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AppShell, PageHeader } from "@/components/AppShell";
import {
  Button,
  Card,
  GentleNote,
  MetaPill,
  SatieteBadge,
  cn,
} from "@/components/ui";
import { useStore } from "@/lib/store";
import { useMarie } from "@/lib/marie/MarieProvider";
import { MARIE_FEEDBACK, MARIE_MEAL_ADDED, pick } from "@/lib/marie/messages";
import { getDish } from "@/lib/engine/dishes";
import { ingredientNom, INGREDIENT_BY_ID } from "@/lib/content/ingredients";
import {
  CUISINE_LABELS,
  MEAL_TYPE_LABELS,
  type MealType,
} from "@/lib/domain/types";
import { JOURS_FR, toIsoDate, weekDates } from "@/lib/engine/dates";
import { APRES_NOTATION } from "@/lib/content/messages";

export default function RecipeDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const recipe = getDish(id);
  const { setMeal, saveFeedback } = useStore();
  const { say, playUi } = useMarie();

  const [showAdd, setShowAdd] = useState(false);
  const [noted, setNoted] = useState(false);
  const today = toIsoDate(new Date());

  const tips = useMemo(() => {
    if (!recipe?.variantes) return [];
    const v = recipe.variantes;
    return [
      v.plusLeger && { label: "Plus léger", text: v.plusLeger },
      v.plusRassasiant && { label: "Plus rassasiant", text: v.plusRassasiant },
      v.plusGourmand && { label: "Plus gourmand", text: v.plusGourmand },
    ].filter(Boolean) as { label: string; text: string }[];
  }, [recipe]);

  if (!recipe) {
    return (
      <AppShell>
        <PageHeader back="/recettes" title="Recette introuvable" />
        <p className="text-sm text-ink-soft">
          Cette recette n&apos;existe plus. Reviens à la liste 🌿
        </p>
      </AppShell>
    );
  }

  const note = (
    patch: Omit<Parameters<typeof saveFeedback>[0], "recipeId" | "date">,
  ) => {
    saveFeedback({ ...patch, recipeId: recipe.id, date: today });
    setNoted(true);
    playUi("choice");
    say(pick(MARIE_FEEDBACK, recipe.nom.length));
  };

  return (
    <AppShell>
      <PageHeader back="/recettes" title={recipe.nom} subtitle={recipe.description} />

      <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2">
        <MetaPill>⏱ {recipe.tempsPrepMin} min</MetaPill>
        <MetaPill>{CUISINE_LABELS[recipe.cuisine]}</MetaPill>
        <MetaPill>
          {recipe.difficulte === 1
            ? "Très simple"
            : recipe.difficulte === 2
              ? "Accessible"
              : "Un peu de cuisine"}
        </MetaPill>
        <SatieteBadge niveau={recipe.satiete} />
      </div>

      {/* Ingrédients */}
      <Card className="mb-5 p-5">
        <h2 className="mb-3 font-[family-name:var(--font-display)] text-lg text-ink">
          Ingrédients
        </h2>
        <ul className="space-y-2">
          {recipe.ingredients.map((ri) => {
            const ing = INGREDIENT_BY_ID[ri.ingredientId];
            return (
              <li
                key={ri.ingredientId}
                className="flex items-center gap-2 text-sm text-ink"
              >
                <span aria-hidden>{ing?.emoji ?? "•"}</span>
                <span>{ingredientNom(ri.ingredientId)}</span>
                {ri.quantite && (
                  <span className="text-ink-faint">— {ri.quantite}</span>
                )}
              </li>
            );
          })}
        </ul>
      </Card>

      {/* Préparation */}
      {recipe.steps && recipe.steps.length > 0 && (
        <Card className="mb-5 p-5">
          <h2 className="mb-3 font-[family-name:var(--font-display)] text-lg text-ink">
            Préparation
          </h2>
          <ol className="space-y-3">
            {recipe.steps.map((s, i) => (
              <li key={i} className="flex gap-3 text-sm text-ink">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage-50 text-xs font-bold text-sage-700">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{s}</span>
              </li>
            ))}
          </ol>
        </Card>
      )}

      {/* Message pédagogique */}
      {recipe.messagePedago && (
        <div className="mb-5">
          <GentleNote ton="rassurant">💡 {recipe.messagePedago}</GentleNote>
        </div>
      )}

      {/* Variantes / ajustements */}
      {tips.length > 0 && (
        <Card className="mb-5 p-5">
          <h2 className="mb-3 font-[family-name:var(--font-display)] text-lg text-ink">
            Envie d&apos;ajuster ?
          </h2>
          <div className="space-y-3">
            {tips.map((t) => (
              <div key={t.label}>
                <p className="text-sm font-medium text-sage-700">{t.label}</p>
                <p className="text-sm text-ink-soft">{t.text}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Ajouter à la semaine */}
      <Card className="mb-5 p-5">
        <button
          type="button"
          onClick={() => setShowAdd((s) => !s)}
          className="flex w-full items-center justify-between"
        >
          <span className="font-[family-name:var(--font-display)] text-lg text-ink">
            Ajouter à ma semaine
          </span>
          <span className="text-ink-soft">{showAdd ? "−" : "+"}</span>
        </button>
        {showAdd && (
          <AddToWeek
            recipeTypes={recipe.types}
            onAdd={(date, type) => {
              setMeal(date, type, recipe.id);
              playUi("add");
              say(pick(MARIE_MEAL_ADDED, recipe.nom.length));
              router.push("/semaine");
            }}
          />
        )}
      </Card>

      {/* Notation rapide */}
      <Card className="p-5">
        <h2 className="mb-1 font-[family-name:var(--font-display)] text-lg text-ink">
          Tu l&apos;as testée ?
        </h2>
        <p className="mb-3 text-sm text-ink-soft">
          Un retour en deux secondes, juste pour mieux te proposer la suite.
        </p>
        {noted ? (
          <GentleNote ton="rassurant">
            {APRES_NOTATION[recipe.nom.length % APRES_NOTATION.length]}
          </GentleNote>
        ) : (
          <div className="flex flex-wrap gap-2">
            <FeedbackBtn onClick={() => note({ aime: true })}>
              👍 J&apos;ai aimé
            </FeedbackBtn>
            <FeedbackBtn onClick={() => note({ satiete: "cale" })}>
              😌 Bien calée
            </FeedbackBtn>
            <FeedbackBtn onClick={() => note({ energie: true })}>
              ⚡ De l&apos;énergie
            </FeedbackBtn>
            <FeedbackBtn onClick={() => note({ facile: true })}>
              ✨ Facile à faire
            </FeedbackBtn>
            <FeedbackBtn onClick={() => note({ refaire: true })}>
              🔁 À refaire
            </FeedbackBtn>
          </div>
        )}
      </Card>
    </AppShell>
  );
}

function FeedbackBtn({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full border border-line bg-card px-4 py-2 text-sm text-ink-soft transition-colors hover:border-sage-300 hover:text-ink"
    >
      {children}
    </button>
  );
}

function AddToWeek({
  recipeTypes,
  onAdd,
}: {
  recipeTypes: MealType[];
  onAdd: (date: string, type: MealType) => void;
}) {
  const dates = weekDates();
  const [dayIdx, setDayIdx] = useState(0);
  const [type, setType] = useState<MealType>(recipeTypes[0]);

  return (
    <div className="mt-4 space-y-4">
      <div>
        <p className="mb-2 text-xs uppercase tracking-wide text-ink-faint">
          Quel jour ?
        </p>
        <div className="flex flex-wrap gap-2">
          {JOURS_FR.map((j, i) => (
            <button
              key={j}
              type="button"
              onClick={() => setDayIdx(i)}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm transition-colors",
                dayIdx === i
                  ? "bg-sage-500 text-white"
                  : "border border-line text-ink-soft hover:border-sage-300",
              )}
            >
              {j.slice(0, 3)}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-xs uppercase tracking-wide text-ink-faint">
          Quel repas ?
        </p>
        <div className="flex flex-wrap gap-2">
          {recipeTypes.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm transition-colors",
                type === t
                  ? "bg-sage-500 text-white"
                  : "border border-line text-ink-soft hover:border-sage-300",
              )}
            >
              {MEAL_TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </div>
      <Button className="w-full" onClick={() => onAdd(dates[dayIdx], type)}>
        Ajouter ce repas
      </Button>
    </div>
  );
}
