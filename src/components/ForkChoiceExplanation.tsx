import React from "react";
import type {
  ChainState,
  Validator,
  LatestMessagesMap,
  BlockRoot,
} from "../core/types";
import { explainForkChoice } from "../core/utils";

interface Props {
  chain: ChainState;
  validators: Validator[];
  latestMessages: LatestMessagesMap;
  head: BlockRoot;
}

export const ForkChoiceExplanation: React.FC<Props> = ({
  chain,
  validators,
  latestMessages,
  head,
}) => {
  const explanation = explainForkChoice(
    chain,
    validators,
    latestMessages,
    head
  );

  return (
    <div className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg border-2 border-purple-200 dark:border-purple-800 transition-colors">
      <h2 className="text-xl font-bold mb-4 text-purple-900 dark:text-purple-200 transition-colors">
        Fork Choice Explanation
      </h2>
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 space-y-2 max-h-96 overflow-y-auto transition-colors">
        {explanation.map((line, idx) => (
          <div
            key={idx}
            className={`text-sm font-mono transition-colors ${
              line.startsWith("  →") || line.startsWith("Final")
                ? "text-green-700 dark:text-green-400 font-bold"
                : line.startsWith("  Weights")
                ? "text-blue-600 dark:text-blue-400"
                : "text-gray-700 dark:text-gray-300"
            }`}>
            {line}
          </div>
        ))}
      </div>
      <div className="mt-4 text-xs text-gray-600 dark:text-gray-400 italic transition-colors">
        LMD GHOST selects the child with the highest vote weight at each step,
        starting from the justified root.
      </div>
    </div>
  );
};
