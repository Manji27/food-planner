/* Messages de Marie, adaptés au contexte « repas de la semaine ».
   Ton : doux, chaleureux, encourageant — façon Animal Crossing.
   Jamais culpabilisant, jamais médical. */

export const MARIE_WELCOME =
  "Coucou, moi c'est Marie ! Je vais t'aider à composer de jolies semaines de repas, en douceur. On y va ensemble ?";

export const MARIE_ONBOARDING_DONE = [
  "Super, j'ai bien noté tes goûts ! Je te prépare des idées de plats rien qu'avec ce que tu aimes.",
  "Parfait ! Avec tout ça, je peux te proposer des plats qui te ressemblent. Régale-toi à choisir !",
];

export const MARIE_WEEK_BUILT = [
  "Et voilà ta semaine 🌿 Variée et rassasiante, comme tu aimes. Tu peux tout changer quand tu veux !",
  "Ta semaine est prête ! J'ai mélangé tes plats pour éviter la routine. Belle semaine à toi !",
  "C'est fait ! Une semaine douce et équilibrée. N'oublie pas : on cherche une semaine qui tient, pas une semaine parfaite.",
];

export const MARIE_FEEDBACK = [
  "Merci pour ton retour, ça m'aide à mieux te connaître !",
  "Bien noté ! Je garde ça en tête pour tes prochaines idées.",
  "Génial, c'est exactement ce genre de retour qui rend la semaine plus juste !",
];

export const MARIE_MEAL_ADDED = [
  "Joli choix ! Je l'ajoute à ta semaine.",
  "Hop, c'est ajouté ! Ça va être bon, ça.",
];

/** Petites phrases quand on tape sur Marie (mascotte). */
export const MARIE_TAPS = [
  "Manger à ta faim, c'est prendre soin de toi. Les féculents aussi ont leur place dans l'assiette !",
  "Un repas plaisir prévu fait partie de l'équilibre. Pas de culpabilité, jamais.",
  "Le poids change d'un jour à l'autre, c'est normal. Ce qui compte, c'est la régularité.",
  "Tu fais déjà le plus important : prendre le temps de bien manger. Je suis fière de toi !",
  "Pas besoin d'une semaine parfaite. Une semaine « assez correcte », c'est déjà une belle victoire.",
  "Une assiette colorée et variée, c'est tout ce qu'on cherche. Tu t'en sors très bien !",
];

/** Choix stable selon une graine (évite de changer à chaque rendu). */
export function pick<T>(arr: T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length];
}
