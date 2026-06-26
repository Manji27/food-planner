/* Messages de rassurance alimentaire.
   Ton : doux, adulte, jamais culpabilisant, jamais médical. */

export const MESSAGES_GENERAUX: string[] = [
  "Un féculent dans un repas ne veut pas dire prendre du poids. C'est simplement de l'énergie.",
  "Une variation de poids d'un jour à l'autre est tout à fait normale.",
  "Manger assez aide souvent à être plus régulière et à éviter les fringales.",
  "Un repas plaisir prévu ne gâche pas une semaine. Il en fait partie.",
  "Tu n'as pas besoin de compenser après un repas plus riche.",
  "Le but n'est pas la perfection, mais la régularité.",
  "Une assiette colorée et variée, c'est déjà beaucoup.",
  "Avoir faim n'est pas un échec. C'est une information utile.",
];

/** Message d'accueil affiché une seule fois (cadre bienveillant + non-médical). */
export const DISCLAIMER_DOUX =
  "Mon assiette t'accompagne dans tes habitudes, en douceur. Ce n'est pas un régime, et ça ne remplace pas un·e professionnel·le de santé.";

/** Message avant un repas plaisir. */
export const PLAISIR_AVANT = "Ce repas fait partie du plan. Profite. 🌿";

/** Message après un repas plaisir. */
export const PLAISIR_APRES =
  "Tu n'as pas besoin de compenser. Le prochain repas normal suffit.";

/** Petites bulles d'encouragement après une notation. */
export const APRES_NOTATION: string[] = [
  "Merci, ça m'aide à mieux te proposer des repas. 🌿",
  "Noté. On garde ce qui te fait du bien.",
  "C'est exactement ce genre de retour qui rend la semaine plus juste.",
];

/** Choisit un message stable selon une graine (évite le flicker au re-render). */
export function messageDuJour(seed: number): string {
  return MESSAGES_GENERAUX[seed % MESSAGES_GENERAUX.length];
}
