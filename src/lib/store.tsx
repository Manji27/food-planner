"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  MealFeedback,
  MealType,
  UserPreferences,
  WeeklyPlan,
} from "@/lib/domain/types";
import * as repo from "@/lib/data/repository";
import {
  buildWeekFromSelection,
  emptyWeek,
  generateWeek,
  regenerateMeal,
} from "@/lib/engine/generate";

interface StoreValue {
  ready: boolean;
  prefs: UserPreferences;
  plan: WeeklyPlan | null;
  feedbacks: MealFeedback[];
  shoppingChecked: Record<string, boolean>;

  savePreferences: (p: Omit<UserPreferences, "updatedAt">) => void;
  generate: (overridePrefs?: UserPreferences) => void;
  buildWeek: (selectedIds: string[], overridePrefs?: UserPreferences) => void;
  setMeal: (date: string, type: MealType, recipeId: string) => void;
  removeMeal: (date: string, type: MealType) => void;
  regenerate: (date: string, type: MealType) => void;
  toggleLock: (date: string, type: MealType) => void;
  saveFeedback: (fb: Omit<MealFeedback, "updatedAt">) => void;
  toggleShopping: (ingredientId: string) => void;
  reset: () => void;
}

const Ctx = createContext<StoreValue | null>(null);

const SHOPPING_KEY = "mon-assiette:shopping-checked";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [prefs, setPrefs] = useState<UserPreferences>(repo.DEFAULT_PREFERENCES);
  const [plan, setPlan] = useState<WeeklyPlan | null>(null);
  const [feedbacks, setFeedbacks] = useState<MealFeedback[]>([]);
  const [shoppingChecked, setShoppingChecked] = useState<
    Record<string, boolean>
  >({});
  const [seed, setSeed] = useState(0);

  // Chargement initial (client only).
  useEffect(() => {
    setPrefs(repo.getPreferences());
    setPlan(repo.getPlan());
    setFeedbacks(repo.getFeedbacks());
    try {
      const raw = window.localStorage.getItem(SHOPPING_KEY);
      if (raw) setShoppingChecked(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  const savePreferences = useCallback(
    (p: Omit<UserPreferences, "updatedAt">) => {
      setPrefs(repo.savePreferences(p));
    },
    [],
  );

  const generate = useCallback(
    (overridePrefs?: UserPreferences) => {
      const nextSeed = seed + 1;
      setSeed(nextSeed);
      const fresh = generateWeek({
        prefs: overridePrefs ?? prefs,
        feedbacks,
        base: plan,
        seed: nextSeed,
      });
      setPlan(repo.savePlan(fresh));
    },
    [prefs, feedbacks, plan, seed],
  );

  const buildWeek = useCallback(
    (selectedIds: string[], overridePrefs?: UserPreferences) => {
      const nextSeed = seed + 1;
      setSeed(nextSeed);
      const fresh = buildWeekFromSelection(
        selectedIds,
        overridePrefs ?? prefs,
        feedbacks,
        new Date(),
        nextSeed,
      );
      setPlan(repo.savePlan(fresh));
    },
    [prefs, feedbacks, seed],
  );

  const setMeal = useCallback(
    (date: string, type: MealType, recipeId: string) => {
      setPlan((prev) => {
        const current = prev ?? emptyWeek();
        const next: WeeklyPlan = {
          ...current,
          jours: current.jours.map((j) =>
            j.date === date
              ? { ...j, repas: { ...j.repas, [type]: { recipeId } } }
              : j,
          ),
        };
        return repo.savePlan(next);
      });
    },
    [],
  );

  const removeMeal = useCallback((date: string, type: MealType) => {
    setPlan((prev) => {
      if (!prev) return prev;
      const next: WeeklyPlan = {
        ...prev,
        jours: prev.jours.map((j) => {
          if (j.date !== date) return j;
          const repas = { ...j.repas };
          delete repas[type];
          return { ...j, repas };
        }),
      };
      return repo.savePlan(next);
    });
  }, []);

  const regenerate = useCallback(
    (date: string, type: MealType) => {
      setPlan((prev) => {
        if (!prev) return prev;
        const nextSeed = seed + 1;
        setSeed(nextSeed);
        const next = regenerateMeal(
          prev,
          date,
          type,
          prefs,
          feedbacks,
          nextSeed,
        );
        return repo.savePlan(next);
      });
    },
    [prefs, feedbacks, seed],
  );

  const toggleLock = useCallback((date: string, type: MealType) => {
    setPlan((prev) => {
      if (!prev) return prev;
      const next: WeeklyPlan = {
        ...prev,
        jours: prev.jours.map((j) => {
          if (j.date !== date) return j;
          const meal = j.repas[type];
          if (!meal) return j;
          return {
            ...j,
            repas: {
              ...j.repas,
              [type]: { ...meal, verrouille: !meal.verrouille },
            },
          };
        }),
      };
      return repo.savePlan(next);
    });
  }, []);

  const saveFeedback = useCallback((fb: Omit<MealFeedback, "updatedAt">) => {
    setFeedbacks(repo.saveFeedback(fb));
  }, []);

  const toggleShopping = useCallback((ingredientId: string) => {
    setShoppingChecked((prev) => {
      const next = { ...prev, [ingredientId]: !prev[ingredientId] };
      try {
        window.localStorage.setItem(SHOPPING_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    repo.resetAll();
    try {
      window.localStorage.removeItem(SHOPPING_KEY);
    } catch {
      /* ignore */
    }
    setPrefs(repo.DEFAULT_PREFERENCES);
    setPlan(null);
    setFeedbacks([]);
    setShoppingChecked({});
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      ready,
      prefs,
      plan,
      feedbacks,
      shoppingChecked,
      savePreferences,
      generate,
      buildWeek,
      setMeal,
      removeMeal,
      regenerate,
      toggleLock,
      saveFeedback,
      toggleShopping,
      reset,
    }),
    [
      ready,
      prefs,
      plan,
      feedbacks,
      shoppingChecked,
      savePreferences,
      generate,
      buildWeek,
      setMeal,
      removeMeal,
      regenerate,
      toggleLock,
      saveFeedback,
      toggleShopping,
      reset,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): StoreValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore doit être utilisé dans <StoreProvider>");
  return v;
}
