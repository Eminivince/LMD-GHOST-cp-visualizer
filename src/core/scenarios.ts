import type {
  BlockNode,
  ChainState,
  Validator,
  LatestMessagesMap,
} from "./types";

function buildChainState(blocks: BlockNode[]): ChainState {
  const blockMap: Record<string, BlockNode> = {};
  const children: Record<string, string[]> = {};
  const parentMap: Record<string, string | null> = {};

  // Initialize all blocks
  for (const block of blocks) {
    blockMap[block.root] = block;
    children[block.root] = [];
    parentMap[block.root] = block.parentRoot;
  }

  // Build children map
  for (const block of blocks) {
    if (block.parentRoot !== null) {
      if (!children[block.parentRoot]) {
        children[block.parentRoot] = [];
      }
      children[block.parentRoot].push(block.root);
    }
  }

  // Find genesis (block with null parent)
  const genesis = blocks.find((b) => b.parentRoot === null);
  if (!genesis) {
    throw new Error("No genesis block found");
  }

  return {
    blocks: blockMap,
    children,
    parentMap,
    justifiedRoot: genesis.root,
  };
}

export function createBasicScenario(): {
  chain: ChainState;
  validators: Validator[];
  latestMessages: LatestMessagesMap;
} {
  const blocks: BlockNode[] = [
    { root: "G", parentRoot: null, slot: 0, proposerIndex: 0 },
    { root: "A", parentRoot: "G", slot: 1, proposerIndex: 1 },
    { root: "B", parentRoot: "A", slot: 2, proposerIndex: 2 },
    { root: "C1", parentRoot: "B", slot: 3, proposerIndex: 3 },
    { root: "C2", parentRoot: "B", slot: 3, proposerIndex: 4 }, // fork at same height
  ];

  const validators: Validator[] = [
    { index: 0, effectiveBalance: 32 },
    { index: 1, effectiveBalance: 32 },
    { index: 2, effectiveBalance: 32 },
    { index: 3, effectiveBalance: 32 },
  ];

  const latestMessages: LatestMessagesMap = {
    0: { validatorIndex: 0, blockRoot: "C1", slot: 3 },
    1: { validatorIndex: 1, blockRoot: "C1", slot: 3 },
    2: { validatorIndex: 2, blockRoot: "C2", slot: 3 },
    3: { validatorIndex: 3, blockRoot: "C2", slot: 3 },
  };

  return {
    chain: buildChainState(blocks),
    validators,
    latestMessages,
  };
}

export function createForkScenario(): {
  chain: ChainState;
  validators: Validator[];
  latestMessages: LatestMessagesMap;
} {
  const blocks: BlockNode[] = [
    { root: "G", parentRoot: null, slot: 0, proposerIndex: 0 },
    { root: "A", parentRoot: "G", slot: 1, proposerIndex: 1 },
    { root: "B1", parentRoot: "A", slot: 2, proposerIndex: 2 },
    { root: "B2", parentRoot: "A", slot: 2, proposerIndex: 3 },
    { root: "C1", parentRoot: "B1", slot: 3, proposerIndex: 4 },
    { root: "C2", parentRoot: "B2", slot: 3, proposerIndex: 5 },
    { root: "D1", parentRoot: "C1", slot: 4, proposerIndex: 6 },
    { root: "D2", parentRoot: "C2", slot: 4, proposerIndex: 7 },
  ];

  const validators: Validator[] = [
    { index: 0, effectiveBalance: 32 },
    { index: 1, effectiveBalance: 32 },
    { index: 2, effectiveBalance: 32 },
    { index: 3, effectiveBalance: 32 },
    { index: 4, effectiveBalance: 32 },
    { index: 5, effectiveBalance: 32 },
  ];

  // More validators voting for B2 branch
  const latestMessages: LatestMessagesMap = {
    0: { validatorIndex: 0, blockRoot: "D1", slot: 4 },
    1: { validatorIndex: 1, blockRoot: "D1", slot: 4 },
    2: { validatorIndex: 2, blockRoot: "D2", slot: 4 },
    3: { validatorIndex: 3, blockRoot: "D2", slot: 4 },
    4: { validatorIndex: 4, blockRoot: "D2", slot: 4 },
    5: { validatorIndex: 5, blockRoot: "D2", slot: 4 },
  };

  return {
    chain: buildChainState(blocks),
    validators,
    latestMessages,
  };
}
