export type BlockRoot = string;

export interface BlockNode {
  root: BlockRoot;
  parentRoot: BlockRoot | null; // null for genesis
  slot: number;
  proposerIndex: number;
}

export interface ChainState {
  blocks: Record<BlockRoot, BlockNode>;
  children: Record<BlockRoot, BlockRoot[]>; // adjacency list
  parentMap: Record<BlockRoot, BlockRoot | null>; // for quick parent lookups
  justifiedRoot: BlockRoot;
}

export interface Validator {
  index: number;
  effectiveBalance: number; // weight in ETH
  isOnline?: boolean; // for network partition simulation
}

export interface LatestMessage {
  validatorIndex: number;
  blockRoot: BlockRoot; // the block they are attesting to (or its descendant)
  slot: number;
}

export type LatestMessagesMap = Record<number, LatestMessage | undefined>;
