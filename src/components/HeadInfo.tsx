import React from "react";
import type {
  BlockRoot,
  ChainState,
  Validator,
  LatestMessagesMap,
} from "../core/types";

interface HeadInfoProps {
  head: BlockRoot;
  chain: ChainState;
  validators: Validator[];
  latestMessages: LatestMessagesMap;
  currentSlot: number;
}

export const HeadInfo: React.FC<HeadInfoProps> = ({
  head,
  chain,
  validators,
  latestMessages,
  currentSlot,
}) => {
  const headBlock = chain.blocks[head];

  // Calculate total weight voting for head
  const getHeadWeight = (): number => {
    let total = 0;
    for (const v of validators) {
      const msg = latestMessages[v.index];
      if (!msg) continue;
      // Check if validator's vote is in head's subtree
      let current: BlockRoot | null = msg.blockRoot;
      while (current !== null) {
        if (current === head) {
          total += v.effectiveBalance;
          break;
        }
        current = chain.parentMap[current] ?? null;
      }
    }
    return total;
  };

  // Get path from justified root to head
  const getHeadPath = (): BlockRoot[] => {
    const path: BlockRoot[] = [];
    let current: BlockRoot | null = head;
    while (current !== null) {
      path.unshift(current);
      current = chain.parentMap[current] ?? null;
    }
    return path;
  };

  const headWeight = getHeadWeight();
  const headPath = getHeadPath();
  const totalWeight = validators.reduce(
    (sum, v) => sum + v.effectiveBalance,
    0
  );

  return (
    <div className="p-6 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-2 border-blue-200 dark:border-blue-800 transition-colors">
      <h2 className="text-xl font-bold mb-4 text-blue-900 dark:text-blue-200 transition-colors">
        Current Head
      </h2>
      <div className="space-y-3">
        <div>
          <span className="font-semibold text-gray-900 dark:text-gray-100 transition-colors">
            Head Block:{" "}
          </span>
          <span className="font-mono text-lg text-blue-700 dark:text-blue-300 transition-colors">
            {head}
          </span>
        </div>
        <div>
          <span className="font-semibold text-gray-900 dark:text-gray-100 transition-colors">
            Slot:{" "}
          </span>
          <span className="text-gray-700 dark:text-gray-300 transition-colors">
            {headBlock?.slot ?? "N/A"}
          </span>
        </div>
        <div>
          <span className="font-semibold text-gray-900 dark:text-gray-100 transition-colors">
            Proposer:{" "}
          </span>
          <span className="text-gray-700 dark:text-gray-300 transition-colors">
            {headBlock?.proposerIndex ?? "N/A"}
          </span>
        </div>
        <div>
          <span className="font-semibold text-gray-900 dark:text-gray-100 transition-colors">
            Vote Weight:{" "}
          </span>
          <span className="font-mono text-gray-700 dark:text-gray-300 transition-colors">
            {headWeight} / {totalWeight} ETH
          </span>
          <span className="ml-2 text-sm text-gray-600 dark:text-gray-400 transition-colors">
            ({((headWeight / totalWeight) * 100).toFixed(1)}%)
          </span>
        </div>
        <div>
          <span className="font-semibold text-gray-900 dark:text-gray-100 transition-colors">
            Path:{" "}
          </span>
          <span className="font-mono text-sm text-gray-700 dark:text-gray-300 transition-colors">
            {headPath.join(" → ")}
          </span>
        </div>
        <div>
          <span className="font-semibold text-gray-900 dark:text-gray-100 transition-colors">
            Current Slot:{" "}
          </span>
          <span className="text-gray-700 dark:text-gray-300 transition-colors">
            {currentSlot}
          </span>
        </div>
      </div>
    </div>
  );
};
