import { ACTIONS, GAME_ID, GAME_VERSION } from './contract.js';

export function attachGABridge(sim, hooks = {}) {
  const api = {
    gameId: GAME_ID,
    version: GAME_VERSION,
    getState: () => sim.getState(),
    dispatch: (action) => sim.dispatch(action),
    step: (dtMs) => sim.step(dtMs),
    getEvents: () => sim.getEvents(),
    listActions: () => Object.values(ACTIONS),
    getActiveMinigame: () => (hooks.getActiveMinigame ? hooks.getActiveMinigame() : null),
  };

  if (typeof globalThis !== 'undefined') {
    globalThis.__GA__ = api;
  }
  return api;
}
