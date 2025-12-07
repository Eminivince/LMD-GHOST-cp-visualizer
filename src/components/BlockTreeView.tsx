import React from "react";
import type { ChainState, BlockRoot } from "../core/types";

interface Props {
  chain: ChainState;
  head: BlockRoot;
}

export const BlockTreeView: React.FC<Props> = ({ chain, head }) => {
  const { blocks } = chain;

  // Group blocks by slot
  const blocksBySlot = Object.values(blocks).reduce((acc, b) => {
    acc[b.slot] = acc[b.slot] || [];
    acc[b.slot].push(b);
    return acc;
  }, {} as Record<number, (typeof blocks)[keyof typeof blocks][]>);

  const slots = Object.keys(blocksBySlot)
    .map(Number)
    .sort((a, b) => a - b);

  // Helper to check if a block is on the head path
  const isOnHeadPath = (blockRoot: BlockRoot): boolean => {
    let current: BlockRoot | null = head;
    while (current !== null) {
      if (current === blockRoot) return true;
      current = chain.parentMap[current] ?? null;
    }
    return false;
  };

  return (
    <div className="p-6 bg-gray-50 rounded-lg">
      <h2 className="text-xl font-bold mb-4">Block Tree</h2>
      <div className="flex gap-8 overflow-x-auto pb-4">
        {slots.map((slot) => (
          <div
            key={slot}
            className="flex flex-col items-center gap-3 min-w-[120px]">
            <div className="text-sm font-semibold text-gray-600">
              Slot {slot}
            </div>
            <div className="flex flex-col gap-2">
              {blocksBySlot[slot].map((b) => {
                const isHead = b.root === head;
                const onPath = isOnHeadPath(b.root);
                return (
                  <div
                    key={b.root}
                    className={`px-4 py-3 rounded border-2 transition-all ${
                      isHead
                        ? "border-green-500 bg-green-50 font-bold text-green-700"
                        : onPath
                        ? "border-blue-400 bg-blue-50 text-blue-700"
                        : "border-gray-300 bg-white text-gray-700"
                    }`}>
                    <div className="text-center font-mono">{b.root}</div>
                    <div className="text-xs text-center mt-1 opacity-75">
                      Proposer {b.proposerIndex}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
