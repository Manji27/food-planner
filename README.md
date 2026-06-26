# Mon assiette 🌿

Une application web personnelle pour construire des semaines de repas **variées,
rassasiantes et sereines** — sans logique de régime, sans culpabilité.

Principe directeur : _« On construit une habitude qui tient, pas une semaine
parfaite. »_

## Le concept

1. **Tu choisis tes aliments préférés**, catégorie par catégorie (glucides,
   protéines, légumes, lipides, petits plaisirs).
2. **L'app te propose des recettes** construites autour de tes goûts.
3. **Tu composes ta semaine** (petit-déjeuner, déjeuner, dîner) — à la main ou
   en laissant l'app remplir pour toi.
4. **La liste de courses** se génère toute seule, rangée par rayon.

## Démarrer

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de production
```

Aucune configuration, aucun compte : **tout est stocké en local** dans le
navigateur (localStorage).

## Architecture

Pensée pour évoluer (Supabase, comptes, mobile) sans réécriture :

```
src/
  app/                écrans (App Router)
    page.tsx          Accueil
    onboarding/       Choix des aliments préférés
    semaine/          Ma semaine (cœur de l'app)
    recettes/         Parcourir + fiche détaillée + mode sélection
    courses/          Liste de courses auto
    profil/           Modifier ses goûts, réinitialiser
  components/         UI (cartes, boutons, shell, carte recette)
  lib/
    domain/types.ts   modèle de données
    content/          aliments, recettes, messages rassurants
    data/repository   accès stockage (localStorage, isolé)
    engine/           logique pure : génération, variété, courses, constats
    store.tsx         état React (contexte)
```

Toute la logique métier (`lib/engine`) est en **fonctions pures** et l'accès aux
données passe uniquement par `lib/data/repository` → pour brancher Supabase plus
tard, il suffit d'en réimplémenter les fonctions.

## Principes de design (non négociables)

- Jamais de calories chiffrées, jamais de rouge « erreur », jamais d'aliments
  « bons / mauvais ».
- La satiété s'exprime en mots (« bien calant »), pas en score coloré.
- Le repas plaisir fait **partie** du plan, pas l'exception.
- Détection douce des semaines trop légères : on observe et on propose
  d'enrichir, jamais on n'alerte.
- Aucun conseil médical (un message bienveillant le rappelle).

## Pistes pour la suite (post-MVP)

- Mode « frigo » et mode « je ne sais pas quoi manger »
- Mode « journée difficile »
- Bilan hebdomadaire doux
- Apprentissage plus fin à partir des retours
- Supabase + comptes + PWA installable / version mobile
