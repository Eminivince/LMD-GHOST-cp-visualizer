import type {
  ChainState,
  Validator,
  LatestMessagesMap,
  BlockRoot,
} from "../core/types";
import { computeLmdGhostHead } from "../core/lmdGhost";

export interface SimulatorState {
  chain: ChainState;
  validators: Validator[];
  latestMessages: LatestMessagesMap;
  currentHead: BlockRoot;
  currentSlot: number;
}

export type SimAction =
  | { type: "SET_MESSAGE"; validatorIndex: number; blockRoot: BlockRoot }
  | {
      type: "LOAD_SCENARIO";
      chain: ChainState;
      validators: Validator[];
      latestMessages: LatestMessagesMap;
    }
  | { type: "STEP_SLOT" }
  | {
      type: "ADD_BLOCK";
      blockRoot: BlockRoot;
      parentRoot: BlockRoot;
      slot: number;
      proposerIndex: number;
    }
  | { type: "TOGGLE_VALIDATOR_ONLINE"; validatorIndex: number }
  | {
      type: "ADD_VALIDATOR";
      effectiveBalance: number;
      isOnline?: boolean;
    };

function computeHead(
  chain: ChainState,
  validators: Validator[],
  latestMessages: LatestMessagesMap
): BlockRoot {
  return computeLmdGhostHead(chain, validators, latestMessages);
}

export function simReducer(
  state: SimulatorState,
  action: SimAction
): SimulatorState {
  switch (action.type) {
    case "SET_MESSAGE": {
      const latestMessages = { ...state.latestMessages };
      latestMessages[action.validatorIndex] = {
        validatorIndex: action.validatorIndex,
        blockRoot: action.blockRoot,
        slot: state.currentSlot,
      };
      const head = computeHead(state.chain, state.validators, latestMessages);
      return { ...state, latestMessages, currentHead: head };
    }

    case "LOAD_SCENARIO": {
      const head = computeHead(
        action.chain,
        action.validators,
        action.latestMessages
      );
      return {
        chain: action.chain,
        validators: action.validators,
        latestMessages: action.latestMessages,
        currentHead: head,
        currentSlot: Math.max(
          ...Object.values(action.chain.blocks).map((b) => b.slot)
        ),
      };
    }

    case "STEP_SLOT": {
      const newSlot = state.currentSlot + 1;
      // For now, just increment slot. Later can add auto-block generation
      return { ...state, currentSlot: newSlot };
    }

    case "ADD_BLOCK": {
      const newBlock = {
        root: action.blockRoot,
        parentRoot: action.parentRoot,
        slot: action.slot,
        proposerIndex: action.proposerIndex,
      };

      const blocks = { ...state.chain.blocks, [action.blockRoot]: newBlock };
      const children = { ...state.chain.children };
      if (!children[action.parentRoot]) {
        children[action.parentRoot] = [];
      }
      children[action.parentRoot] = [
        ...children[action.parentRoot],
        action.blockRoot,
      ];
      const parentMap = {
        ...state.chain.parentMap,
        [action.blockRoot]: action.parentRoot,
      };

      const newChain: ChainState = {
        ...state.chain,
        blocks,
        children,
        parentMap,
      };

      const head = computeHead(
        newChain,
        state.validators,
        state.latestMessages
      );
      return { ...state, chain: newChain, currentHead: head };
    }

    case "TOGGLE_VALIDATOR_ONLINE": {
      const validators = state.validators.map((v) =>
        v.index === action.validatorIndex
          ? { ...v, isOnline: v.isOnline === false ? true : false }
          : v
      );
      const head = computeHead(state.chain, validators, state.latestMessages);
      return { ...state, validators, currentHead: head };
    }

    case "ADD_VALIDATOR": {
      // Find the next available validator index
      const maxIndex = state.validators.reduce(
        (max, v) => Math.max(max, v.index),
        -1
      );
      const newIndex = maxIndex + 1;

      const newValidator: Validator = {
        index: newIndex,
        effectiveBalance: action.effectiveBalance,
        isOnline: action.isOnline !== undefined ? action.isOnline : true,
      };

      const validators = [...state.validators, newValidator];
      // New validator starts with no latest message
      const head = computeHead(state.chain, validators, state.latestMessages);
      return { ...state, validators, currentHead: head };
    }

    default:
      return state;
  }
}
