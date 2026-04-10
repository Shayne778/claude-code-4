const STEP = 1000;

/**
 * Compute a position value between two adjacent positions.
 * Uses midpoint arithmetic; the server handles rebalancing when gaps collapse.
 */
export const taskRepository = {
  computePosition(prevPos: number | null, nextPos: number | null): number {
    if (prevPos === null && nextPos === null) return STEP;
    if (prevPos === null) return nextPos! > STEP ? nextPos! / 2 : nextPos! - STEP;
    if (nextPos === null) return prevPos + STEP;
    return (prevPos + nextPos) / 2;
  },
};
