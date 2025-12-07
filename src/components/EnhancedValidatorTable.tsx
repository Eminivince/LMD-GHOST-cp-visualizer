import React, { useState } from "react";
import type { Validator, BlockRoot, LatestMessagesMap } from "../core/types";

interface ValidatorTableProps {
  validators: Validator[];
  availableBlocks: BlockRoot[];
  latestMessages: LatestMessagesMap;
  onChangeVote: (validatorIndex: number, blockRoot: BlockRoot) => void;
  onToggleOnline: (validatorIndex: number) => void;
}

export const EnhancedValidatorTable: React.FC<ValidatorTableProps> = ({
  validators,
  availableBlocks,
  latestMessages,
  onChangeVote,
  onToggleOnline,
}) => {
  const [filterOnline, setFilterOnline] = useState<boolean | null>(null);

  const filteredValidators = validators.filter((v) => {
    if (filterOnline === null) return true;
    return filterOnline ? v.isOnline !== false : v.isOnline === false;
  });

  const totalWeight = validators.reduce(
    (sum, v) => sum + v.effectiveBalance,
    0
  );
  const onlineWeight = validators
    .filter((v) => v.isOnline !== false)
    .reduce((sum, v) => sum + v.effectiveBalance, 0);

  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-lg border-2 border-gray-200 dark:border-gray-700 shadow-lg transition-colors">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 transition-colors">
          Validators & Votes
        </h2>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-600 dark:text-gray-400 transition-colors">
            Total: {totalWeight} ETH | Online: {onlineWeight} ETH
          </div>
          <select
            value={
              filterOnline === null
                ? "all"
                : filterOnline
                ? "online"
                : "offline"
            }
            onChange={(e) => {
              const val = e.target.value;
              setFilterOnline(val === "all" ? null : val === "online");
            }}
            className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition-colors">
            <option value="all">All Validators</option>
            <option value="online">Online Only</option>
            <option value="offline">Offline Only</option>
          </select>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100 dark:bg-gray-700 transition-colors">
              <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-left text-gray-900 dark:text-gray-100 transition-colors">
                Validator
              </th>
              <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-left text-gray-900 dark:text-gray-100 transition-colors">
                Balance (ETH)
              </th>
              <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-left text-gray-900 dark:text-gray-100 transition-colors">
                Status
              </th>
              <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-left text-gray-900 dark:text-gray-100 transition-colors">
                Voting for
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredValidators.map((v) => {
              const isOnline = v.isOnline !== false;
              const currentVote = latestMessages[v.index]?.blockRoot;
              return (
                <tr
                  key={v.index}
                  className={`hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${
                    !isOnline ? "opacity-50 bg-gray-100 dark:bg-gray-800" : ""
                  }`}>
                  <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 font-mono text-gray-900 dark:text-gray-100 transition-colors">
                    {v.index}
                  </td>
                  <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-gray-900 dark:text-gray-100 transition-colors">
                    {v.effectiveBalance}
                  </td>
                  <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 transition-colors">
                    <button
                      onClick={() => onToggleOnline(v.index)}
                      className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                        isOnline
                          ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/50"
                          : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900/50"
                      }`}>
                      {isOnline ? "🟢 Online" : "🔴 Offline"}
                    </button>
                  </td>
                  <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 transition-colors">
                    <select
                      value={currentVote ?? ""}
                      onChange={(e) => {
                        if (e.target.value) {
                          onChangeVote(v.index, e.target.value);
                        }
                      }}
                      disabled={!isOnline}
                      className={`w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded font-mono bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition-colors ${
                        !isOnline ? "opacity-50 cursor-not-allowed" : ""
                      }`}>
                      <option value="">—</option>
                      {availableBlocks.map((root) => (
                        <option key={root} value={root}>
                          {root}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
