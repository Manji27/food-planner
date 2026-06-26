"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Button, Card, Chip, GentleNote, LinkButton } from "@/components/ui";
import { useStore } from "@/lib/store";
import { ingredientsByCategory } from "@/lib/content/ingredients";
import { CategoryIcon } from "@/components/FoodIcon";
import {
  CATEGORY_LABELS,
  CUISINE_LABELS,
  type Cuisine,
  type IngredientCategory,
} from "@/lib/domain/types";

const CATEGORIES: IngredientCategory[] = [
  "glucide",
  "proteine",
  "legume",
  "lipide",
  "plaisir",
];

export default function ProfilPage() {
  const router = useRouter();
  const { ready, prefs, savePreferences, reset } = useStore();
  const [aimes, setAimes] = useState<string[]>(prefs.aimes);
  const [cuisines, setCuisines] = useState<Cuisine[]>(prefs.cuisinesPreferees);
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!ready) return <AppShell>{null}</AppShell>;

  const toggleAime = (id: string) => {
    setSaved(false);
    setAimes((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };
  const toggleCuisine = (c: Cuisine) => {
    setSaved(false);
    setCuisines((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]));
  };

  const save = () => {
    savePreferences({
      ...prefs,
      aimes,
      cuisinesPreferees: cuisines,
      onboardingFait: true,
    });
    setSaved(true);
  };

  const doReset = () => {
    reset();
    router.push("/");
  };

  return (
    <AppShell>
      <PageHeader
        title="Mon profil"
        subtitle="Tes goûts guident les recettes proposées. Ajuste-les quand tu veux."
      />

      <div className="space-y-6">
        {CATEGORIES.map((cat) => (
          <Card key={cat} className="p-5">
            <h2 className="mb-3 flex items-center gap-2 font-[family-name:var(--font-display)] text-lg text-ink">
              <CategoryIcon categorie={cat} size={30} />
              {CATEGORY_LABELS[cat]}
            </h2>
            <div className="flex flex-wrap gap-2">
              {ingredientsByCategory(cat).map((ing) => (
                <Chip
                  key={ing.id}
                  selected={aimes.includes(ing.id)}
                  onClick={() => toggleAime(ing.id)}
                >
                  {ing.emoji && <span aria-hidden>{ing.emoji}</span>}
                  {ing.nom}
                </Chip>
              ))}
            </div>
          </Card>
        ))}

        <Card className="p-5">
          <h2 className="mb-3 font-[family-name:var(--font-display)] text-lg text-ink">
            Cuisines préférées
          </h2>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(CUISINE_LABELS) as Cuisine[]).map((c) => (
              <Chip
                key={c}
                selected={cuisines.includes(c)}
                onClick={() => toggleCuisine(c)}
              >
                {CUISINE_LABELS[c]}
              </Chip>
            ))}
          </div>
        </Card>

        {saved && (
          <GentleNote ton="rassurant">
            C&apos;est enregistré. Tes prochaines suggestions en tiendront
            compte. 🌿
          </GentleNote>
        )}

        <Button className="w-full" onClick={save}>
          Enregistrer mes goûts
        </Button>

        <div className="pt-2">
          <LinkButton href="/onboarding" variant="outline" className="w-full">
            Refaire le parcours de découverte
          </LinkButton>
        </div>

        <Card className="p-5">
          <h2 className="font-[family-name:var(--font-display)] text-lg text-ink">
            Repartir de zéro
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            Efface tes goûts, ta semaine et tes retours. Sans jugement — parfois
            ça fait du bien de recommencer.
          </p>
          {confirmReset ? (
            <div className="mt-3 flex gap-2">
              <Button variant="outline" onClick={doReset} className="flex-1">
                Oui, tout effacer
              </Button>
              <Button
                variant="ghost"
                onClick={() => setConfirmReset(false)}
                className="flex-1"
              >
                Annuler
              </Button>
            </div>
          ) : (
            <Button
              variant="ghost"
              onClick={() => setConfirmReset(true)}
              className="mt-3"
            >
              Réinitialiser
            </Button>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
