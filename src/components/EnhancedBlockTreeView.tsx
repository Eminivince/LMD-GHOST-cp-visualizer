import React, { useState } from "react";
import type {
  ChainState,
  BlockRoot,
  Validator,
  LatestMessagesMap,
} from "../core/types";
import {
  getVoteWeightForBlock,
  getValidatorsVotingForBlock,
} from "../core/utils";

interface Props {
  chain: ChainState;
  head: BlockRoot;
  validators: Validator[];
  latestMessages: LatestMessagesMap;
}

export const EnhancedBlockTreeView: React.FC<Props> = ({
  chain,
  head,
  validators,
  latestMessages,
}) => {
  const [hoveredBlock, setHoveredBlock] = useState<BlockRoot | null>(null);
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
    <div className="p-6 bg-white dark:bg-gray-800 rounded-lg border-2 border-gray-200 dark:border-gray-700 shadow-lg transition-colors">
      <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-gray-100 transition-colors">
        Block Tree Visualization
      </h2>
      <div className="relative overflow-auto pb-4">
        <div className="flex flex-col gap-8 min-w-max">
          {slots.map((slot, slotIdx) => (
            <div key={slot} className="relative">
              {/* Draw connections to next slot */}
              {slotIdx < slots.length - 1 && (
                <div className="absolute top-full left-0 right-0 h-8 flex items-center justify-center">
                  {blocksBySlot[slot].map((parentBlock) => {
                    const children = chain.children[parentBlock.root] || [];
                    if (children.length === 0) return null;
                    const isOnPath = isOnHeadPath(parentBlock.root);
                    return (
                      <div
                        key={parentBlock.root}
                        className="absolute"
                        style={{
                          left: `${
                            (blocksBySlot[slot].findIndex(
                              (b) => b.root === parentBlock.root
                            ) +
                              0.5) *
                            (100 / blocksBySlot[slot].length)
                          }%`,
                        }}>
                        <div
                          className={`w-0.5 h-full ${
                            isOnPath ? "bg-blue-500" : "bg-gray-300"
                          }`}
                          style={{ height: "32px" }}
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center gap-4">
                <div className="text-sm font-semibold text-gray-600 dark:text-gray-400 w-20 text-right transition-colors">
                  Slot {slot}
                </div>
                <div className="flex gap-4">
                  {blocksBySlot[slot].map((b) => {
                    const isHead = b.root === head;
                    const onPath = isOnHeadPath(b.root);
                    const voteWeight = getVoteWeightForBlock(
                      b.root,
                      chain,
                      validators,
                      latestMessages
                    );
                    const votingValidators = getValidatorsVotingForBlock(
                      b.root,
                      chain,
                      validators,
                      latestMessages
                    );
                    const isHovered = hoveredBlock === b.root;
                    const parent = b.parentRoot
                      ? chain.blocks[b.parentRoot]
                      : null;

                    return (
                      <div key={b.root} className="relative">
                        {/* Connection line from parent */}
                        {parent && slotIdx > 0 && (
                          <div
                            className={`absolute bottom-full left-1/2 w-0.5 ${
                              onPath && isOnHeadPath(parent.root)
                                ? "bg-blue-500"
                                : "bg-gray-300"
                            }`}
                            style={{
                              height: "32px",
                              transform: "translateX(-50%)",
                            }}
                          />
                        )}

                        <div
                          onMouseEnter={() => setHoveredBlock(b.root)}
                          onMouseLeave={() => setHoveredBlock(null)}
                          className={`relative px-4 py-3 rounded-lg border-2 transition-all cursor-pointer ${
                            isHead
                              ? "border-green-500 dark:border-green-400 bg-green-50 dark:bg-green-900/30 font-bold text-green-700 dark:text-green-300 shadow-lg scale-105"
                              : onPath
                              ? "border-blue-400 dark:border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                              : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:border-gray-400 dark:hover:border-gray-500"
                          } ${
                            isHovered
                              ? "ring-4 ring-yellow-300 dark:ring-yellow-500"
                              : ""
                          }`}>
                          <div className="text-center font-mono font-bold text-lg">
                            {b.root}
                          </div>
                          <div className="text-xs text-center mt-1 opacity-75">
                            Proposer {b.proposerIndex}
                          </div>
                          <div className="text-xs text-center mt-1 font-semibold text-blue-600 dark:text-blue-400 transition-colors">
                            {voteWeight} ETH
                          </div>
                          {isHovered && (
                            <div className="absolute left-full ml-4 top-0 bg-gray-900 dark:bg-gray-700 text-white dark:text-gray-100 p-3 rounded-lg shadow-xl z-50 min-w-[200px] transition-colors">
                              <div className="font-bold mb-2">
                                Block {b.root}
                              </div>
                              <div className="text-xs space-y-1">
                                <div>Slot: {b.slot}</div>
                                <div>Proposer: {b.proposerIndex}</div>
                                <div>Vote Weight: {voteWeight} ETH</div>
                                <div>
                                  Voting Validators: {votingValidators.length}
                                </div>
                                {votingValidators.length > 0 && (
                                  <div className="mt-2 pt-2 border-t border-gray-700">
                                    Validators: {votingValidators.join(", ")}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
