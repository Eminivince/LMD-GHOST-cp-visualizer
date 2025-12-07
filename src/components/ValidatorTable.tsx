import React from "react";
import type { Validator, BlockRoot, LatestMessagesMap } from "../core/types";

interface ValidatorTableProps {
  validators: Validator[];
  availableBlocks: BlockRoot[];
  latestMessages: LatestMessagesMap;
  onChangeVote: (validatorIndex: number, blockRoot: BlockRoot) => void;
}

export const ValidatorTable: React.FC<ValidatorTableProps> = ({
  validators,
  availableBlocks,
  latestMessages,
  onChangeVote,
}) => {
  return (
    <div className="p-6 bg-gray-50 rounded-lg">
      <h2 className="text-xl font-bold mb-4">Validators & Votes</h2>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-200">
              <th className="border border-gray-300 px-4 py-2 text-left">
                Validator
              </th>
              <th className="border border-gray-300 px-4 py-2 text-left">
                Balance (ETH)
              </th>
              <th className="border border-gray-300 px-4 py-2 text-left">
                Voting for
              </th>
            </tr>
          </thead>
          <tbody>
            {validators.map((v) => (
              <tr key={v.index} className="hover:bg-gray-100">
                <td className="border border-gray-300 px-4 py-2 font-mono">
                  {v.index}
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  {v.effectiveBalance}
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  <select
                    value={latestMessages[v.index]?.blockRoot ?? ""}
                    onChange={(e) => {
                      if (e.target.value) {
                        onChangeVote(v.index, e.target.value);
                      }
                    }}
                    className="w-full px-2 py-1 border border-gray-300 rounded font-mono">
                    <option value="">—</option>
                    {availableBlocks.map((root) => (
                      <option key={root} value={root}>
                        {root}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
