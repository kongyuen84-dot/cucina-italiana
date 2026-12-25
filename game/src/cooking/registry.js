// Registry of all 5 Cooking Mama interactive mini-games for Mercato del Sole.
// Zero DOM/window dependencies — headless-safe for Node.js.

import { tagliaMinigame } from './minigames/taglia.js';
import { mescolaMinigame } from './minigames/mescola.js';
import { giraMinigame } from './minigames/gira.js';
import { versaMinigame } from './minigames/versa.js';
import { spolveraMinigame } from './minigames/spolvera.js';

export const MINIGAME_MODULES = Object.freeze({
  taglia: tagliaMinigame,
  mescola: mescolaMinigame,
  gira: giraMinigame,
  versa: versaMinigame,
  spolvera: spolveraMinigame,
});

export function getMinigameById(verbId) {
  return MINIGAME_MODULES[verbId] || null;
}

export * from './cooking-contract.js';
