"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Button, Chip, cn } from "@/components/ui";
import { MarieBubble } from "@/components/MarieBubble";
import { CategoryIcon } from "@/components/FoodIcon";
import { useStore } from "@/lib/store";
import { useMarie } from "@/lib/marie/MarieProvider";
import { useSpeech } from "@/lib/marie/useSpeech";
import { playSound } from "@/lib/marie/sounds";
import { MARIE_ONBOARDING_DONE, pick } from "@/lib/marie/messages";
import { ingredientsByCategory } from "@/lib/content/ingredients";
import { CATEGORY_LABELS, type IngredientCategory } from "@/lib/domain/types";

type Step =
  | { kind: "intro" }
  | { kind: "categorie"; categorie: IngredientCategory };

const CATEGORIES: IngredientCategory[] = [
  "glucide",
  "proteine",
  "legume",
  "lipide",
  "plaisir",
];

const STEPS: Step[] = [
  { kind: "intro" },
  ...CATEGORIES.map((categorie) => ({ kind: "categorie", categorie }) as Step),
];

const INTRO_SPEECH =
  "Coucou, moi c'est Marie ! On va noter ensemble les aliments que tu aimes, catégorie par catégorie. Rien n'est interdit ni « mauvais » : choisis simplement ce qui te fait plaisir. On y va ?";

const CATEGORY_SPEECH: Record<IngredientCategory, string> = {
  glucide:
    "On commence par les glucides : pâtes, riz, pommes de terre… Choisis tout ce qui te tente, ce sont eux qui donnent de l'énergie !",
  proteine:
    "Place aux protéines ! Poulet, œufs, thon, tofu… Lesquelles te font envie ?",
  legume:
    "Et côté légumes ? Prends ceux que tu aimes — et si tu n'en choisis pas, pas de souci, je n'en glisserai pas dans tes plats.",
  lipide:
    "Un peu de goût et de gourmandise maintenant : avocat, fromage, huile d'olive… Choisis tes préférés !",
  plaisir:
    "Et les petits plaisirs ? Chocolat, miel… parce qu'un repas qui fait plaisir, ça compte aussi 🌿",
};

export default function OnboardingPage() {
  const router = useRouter();
  const { prefs, savePreferences } = useStore();
  const { say } = useMarie();

  const [stepIndex, setStepIndex] = useState(0);
  const [aimes, setAimes] = useState<string[]>(prefs.aimes);
  const [bubbleVisible, setBubbleVisible] = useState(true);

  const step = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;
  const progress = Math.round(((stepIndex + 1) / STEPS.length) * 100);

  const narration =
    step.kind === "intro" ? INTRO_SPEECH : CATEGORY_SPEECH[step.categorie];
  const { text, done, skip } = useSpeech(narration);

  // À chaque étape, Marie reprend la parole (bulle ré-affichée).
  useEffect(() => {
    setBubbleVisible(true);
  }, [stepIndex]);

  // Quand Marie a fini sa phrase, la bulle s'efface pour laisser place aux choix.
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setBubbleVisible(false), 1500);
    return () => clearTimeout(t);
  }, [done, stepIndex]);

  const toggleAime = (id: string) => {
    playSound("choice");
    setAimes((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const prev = () => {
    playSound("selector");
    setStepIndex((i) => Math.max(i - 1, 0));
  };

  const next = () => {
    playSound("selector");
    if (!isLast) {
      setStepIndex((i) => i + 1);
      return;
    }
    savePreferences({ ...prefs, aimes, onboardingFait: true });
    say(pick(MARIE_ONBOARDING_DONE, aimes.length));
    router.push("/composer");
  };

  // Tap sur la bulle : finir la frappe d'un coup, ou la masquer si déjà finie.
  const onBubbleTap = () => {
    if (!done) skip();
    else setBubbleVisible(false);
  };

  const categoryCount = useMemo(() => {
    if (step.kind !== "categorie") return 0;
    return ingredientsByCategory(step.categorie).filter((i) =>
      aimes.includes(i.id),
    ).length;
  }, [step, aimes]);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-5 py-6">
      {/* Progression */}
      <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-sand">
        <div
          className="h-full rounded-full bg-sage-500 transition-all duration-500"
          style={{ width: `${Math.max(progress, 6)}%` }}
        />
      </div>

      {/* Zone de jeu : le « menu » d'aliments (ou un accueil pour l'intro) */}
      <div className="flex-1 overflow-y-auto pb-2">
        {step.kind === "categorie" ? (
          <div className="animate-fade-up">
            <div className="mb-3 flex items-center gap-2 px-1">
              <CategoryIcon categorie={step.categorie} size={34} />
              <p className="text-xs uppercase tracking-wide text-ink-faint">
                {CATEGORY_LABELS[step.categorie]}
              </p>
            </div>
            <CategoryPicker
              categorie={step.categorie}
              selected={aimes}
              onToggle={toggleAime}
            />
            <p className="mt-3 px-1 text-xs text-ink-faint">
              {categoryCount > 0
                ? `${categoryCount} sélectionné${categoryCount > 1 ? "s" : ""} — autant que tu veux 🌿`
                : "Touche les aliments que tu aimes."}
            </p>
          </div>
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="px-6 text-center font-[family-name:var(--font-display)] text-2xl text-ink">
              On apprend à te connaître ✨
            </p>
          </div>
        )}
      </div>

      {/* Marie + sa boîte de dialogue (toute la narration passe par là) */}
      <div className="pt-2">
        <div className="flex items-end gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/marie/marie.webp"
            alt="Marie"
            className="h-[120px] w-auto shrink-0 drop-shadow-[0_3px_4px_rgba(107,86,64,0.22)]"
          />
          <div className="min-w-0 flex-1 pb-1">
            {bubbleVisible && (
              <MarieBubble
                inline
                text={text}
                done={done}
                onClick={onBubbleTap}
              />
            )}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            onClick={prev}
            className={cn(stepIndex === 0 && "invisible")}
          >
            Retour
          </Button>
          <Button onClick={next}>
            {step.kind === "intro"
              ? "Commencer"
              : isLast
                ? "Voir mes plats"
                : "Continuer"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function CategoryPicker({
  categorie,
  selected,
  onToggle,
}: {
  categorie: IngredientCategory;
  selected: string[];
  onToggle: (id: string) => void;
}) {
  const items = ingredientsByCategory(categorie).sort(
    (a, b) => Number(!!b.courant) - Number(!!a.courant),
  );
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((ing) => (
        <Chip
          key={ing.id}
          selected={selected.includes(ing.id)}
          onClick={() => onToggle(ing.id)}
        >
          {ing.emoji && <span aria-hidden>{ing.emoji}</span>}
          {ing.nom}
        </Chip>
      ))}
    </div>
  );
}
