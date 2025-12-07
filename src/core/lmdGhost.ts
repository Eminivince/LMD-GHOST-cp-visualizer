import type {
  BlockRoot,
  ChainState,
  Validator,
  LatestMessagesMap,
} from "./types";

function isDescendant(
  target: BlockRoot,
  ancestor: BlockRoot,
  parentMap: Record<BlockRoot, BlockRoot | null>
): boolean {
  let current: BlockRoot | null = target;
  while (current !== null) {
    if (current === ancestor) return true;
    current = parentMap[current] ?? null;
  }
  return false;
}

function weightForChildSubtree(
  childRoot: BlockRoot,
  validators: Validator[],
  latestMessages: LatestMessagesMap,
  parentMap: Record<BlockRoot, BlockRoot | null>
): number {
  let total = 0;
  for (const v of validators) {
    const msg = latestMessages[v.index];
    if (!msg) continue;
    // Check if the validator's latest message is in the child's subtree
    if (isDescendant(msg.blockRoot, childRoot, parentMap)) {
      total += v.effectiveBalance;
    }
  }
  return total;
}

export function computeLmdGhostHead(
  chain: ChainState,
  validators: Validator[],
  latestMessages: LatestMessagesMap
): BlockRoot {
  const { justifiedRoot, children, parentMap } = chain;
  let current = justifiedRoot;

  while (true) {
    const childRoots = children[current] ?? [];
    if (childRoots.length === 0) break;

    let bestChild = childRoots[0];
    let bestWeight = weightForChildSubtree(
      bestChild,
      validators,
      latestMessages,
      parentMap
    );

    for (let i = 1; i < childRoots.length; i++) {
      const c = childRoots[i];
      const w = weightForChildSubtree(c, validators, latestMessages, parentMap);
      if (w > bestWeight) {
        bestWeight = w;
        bestChild = c;
      }
    }

    // If all children have zero weight, stop at current
    if (bestWeight === 0) break;

    current = bestChild;
  }

  return current;
}
