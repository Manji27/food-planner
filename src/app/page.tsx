"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { Card, LinkButton, SectionTitle } from "@/components/ui";
import { MarieMascot } from "@/components/MarieMascot";
import { useStore } from "@/lib/store";
import { useMarie } from "@/lib/marie/MarieProvider";
import { MARIE_WELCOME } from "@/lib/marie/messages";
import { MEAL_TYPE_LABELS, MEAL_TYPE_ORDER, type MealType } from "@/lib/domain/types";
import { getDish } from "@/lib/engine/dishes";
import { JOURS_FR, toIsoDate, weekDates } from "@/lib/engine/dates";

let greeted = false;

export default function HomePage() {
  const { ready, prefs, plan } = useStore();
  const { say } = useMarie();

  // Marie accueille une fois par session, quand l'app est prête.
  useEffect(() => {
    if (ready && prefs.onboardingFait && !greeted) {
      greeted = true;
      const t = setTimeout(() => say(MARIE_WELCOME), 700);
      return () => clearTimeout(t);
    }
  }, [ready, prefs.onboardingFait, say]);

  if (!ready) return <AppShell>{null}</AppShell>;

  const dates = weekDates();
  const today = toIsoDate(new Date());
  const types = prefs.repasAPlanifier.length
    ? prefs.repasAPlanifier
    : MEAL_TYPE_ORDER;

  const plannedCount = plan
    ? plan.jours.reduce((n, j) => n + Object.keys(j.repas).length, 0)
    : 0;
  const hasWeek = plannedCount > 0;

  return (
    <AppShell>
      <header className="mb-6 flex items-start justify-between gap-3 animate-fade-up">
        <div className="min-w-0">
          <p className="text-sm text-ink-soft">Mon assiette</p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-[32px] font-extrabold leading-tight text-ink">
            Bonjour 🌿
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
            {hasWeek
              ? "Voici ta semaine. Tout est là, tu peux la modifier quand tu veux."
              : "On construit une semaine de repas qui te ressemble — variée, rassasiante, et sans prise de tête."}
          </p>
        </div>
        {prefs.onboardingFait && <MarieMascot size={86} className="-mt-1" />}
      </header>

      {!prefs.onboardingFait ? (
        <Card className="animate-fade-up p-6">
          <SectionTitle hint="Quelques aliments que tu aimes, et c'est parti. 2 minutes, pas plus.">
            Commençons en douceur
          </SectionTitle>
          <LinkButton href="/onboarding" className="mt-2 w-full">
            Choisir mes aliments préférés
          </LinkButton>
        </Card>
      ) : !hasWeek ? (
        <Card className="animate-fade-up p-6">
          <SectionTitle hint="Choisis tes plats et on remplit ta semaine.">
            Ta semaine est encore vide
          </SectionTitle>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <LinkButton href="/composer" className="flex-1">
              Choisir mes plats
            </LinkButton>
            <LinkButton href="/recettes" variant="soft" className="flex-1">
              Parcourir les recettes
            </LinkButton>
          </div>
        </Card>
      ) : (
        <>
          <div className="mb-5 flex flex-col gap-2 sm:flex-row animate-fade-up">
            <LinkButton href="/semaine" className="flex-1">
              Modifier ma semaine
            </LinkButton>
            <LinkButton href="/courses" variant="soft" className="flex-1">
              🛒 Liste de courses
            </LinkButton>
          </div>

          <div className="space-y-5 animate-fade-up">
            {dates.map((date, i) => {
              const day = plan?.jours.find((j) => j.date === date);
              const isToday = date === today;
              return (
                <section key={date}>
                  <h2
                    className={`mb-2 px-1 font-[family-name:var(--font-display)] text-lg ${
                      isToday ? "text-sage-700" : "text-ink"
                    }`}
                  >
                    {JOURS_FR[i]}
                    {isToday && (
                      <span className="ml-2 align-middle text-xs font-sans text-sage-600">
                        aujourd&apos;hui
                      </span>
                    )}
                  </h2>
                  <Card className="divide-y divide-line p-0">
                    {types.map((type) => {
                      const meal = day?.repas[type as MealType];
                      const recipe = meal ? getDish(meal.recipeId) : undefined;
                      return (
                        <Link
                          key={type}
                          href={
                            recipe
                              ? `/recettes/${recipe.id}`
                              : `/recettes?slot=${date}|${type}`
                          }
                          className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-sand/40"
                        >
                          <span className="w-24 shrink-0 text-[11px] uppercase tracking-wide text-ink-faint">
                            {MEAL_TYPE_LABELS[type as MealType]}
                          </span>
                          {recipe ? (
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium text-ink">
                                {recipe.nom}
                              </span>
                              <span className="text-xs text-ink-soft">
                                ⏱ {recipe.tempsPrepMin} min
                              </span>
                            </span>
                          ) : (
                            <span className="flex-1 text-sm text-ink-faint">
                              + Ajouter
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </Card>
                </section>
              );
            })}
          </div>
        </>
      )}
    </AppShell>
  );
}
