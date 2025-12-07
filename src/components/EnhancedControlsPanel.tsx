import React, { useState, useEffect } from "react";
import type { ChainState, Validator, LatestMessagesMap } from "../core/types";
import { createBasicScenario, createForkScenario } from "../core/scenarios";

interface ControlsPanelProps {
  onLoadScenario: (scenario: {
    chain: ChainState;
    validators: Validator[];
    latestMessages: LatestMessagesMap;
  }) => void;
  onStepSlot: () => void;
  onAddBlock: (
    parentRoot: string,
    blockRoot: string,
    proposerIndex: number
  ) => void;
  onAddValidator: (effectiveBalance: number, isOnline?: boolean) => void;
  currentSlot: number;
  availableBlocks: string[];
  validators: Validator[];
}

export const EnhancedControlsPanel: React.FC<ControlsPanelProps> = ({
  onLoadScenario,
  onStepSlot,
  onAddBlock,
  onAddValidator,
  currentSlot,
  availableBlocks,
  validators,
}) => {
  const [isAutoStepping, setIsAutoStepping] = useState(false);
  const [stepSpeed, setStepSpeed] = useState(2000); // ms
  const [newBlockRoot, setNewBlockRoot] = useState("");
  const [newBlockParent, setNewBlockParent] = useState("");
  const [newBlockProposer, setNewBlockProposer] = useState(0);
  const [newValidatorBalance, setNewValidatorBalance] = useState(32);
  const [newValidatorOnline, setNewValidatorOnline] = useState(true);

  useEffect(() => {
    if (isAutoStepping) {
      const interval = setInterval(() => {
        onStepSlot();
      }, stepSpeed);
      return () => clearInterval(interval);
    }
  }, [isAutoStepping, stepSpeed, onStepSlot]);

  const handleAddBlock = () => {
    if (newBlockRoot && newBlockParent) {
      onAddBlock(newBlockParent, newBlockRoot, newBlockProposer);
      setNewBlockRoot("");
      setNewBlockParent(availableBlocks[availableBlocks.length - 1] || "");
    }
  };

  const handleAddValidator = () => {
    if (newValidatorBalance > 0) {
      onAddValidator(newValidatorBalance, newValidatorOnline);
      setNewValidatorBalance(32); // Reset to default
      setNewValidatorOnline(true);
    }
  };

  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-lg border-2 border-gray-200 dark:border-gray-700 shadow-lg transition-colors">
      <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100 transition-colors">
        Controls
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Scenario Controls */}
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-700 dark:text-gray-300 transition-colors">
            Scenarios
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onLoadScenario(createBasicScenario())}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors">
              Basic Scenario
            </button>
            <button
              onClick={() => onLoadScenario(createForkScenario())}
              className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors">
              Fork Scenario
            </button>
          </div>
        </div>

        {/* Slot Controls */}
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-700 dark:text-gray-300 transition-colors">
            Slot Simulation
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={onStepSlot}
              className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 transition-colors">
              Step Slot ({currentSlot} → {currentSlot + 1})
            </button>
            <button
              onClick={() => setIsAutoStepping(!isAutoStepping)}
              className={`px-4 py-2 rounded transition-colors ${
                isAutoStepping
                  ? "bg-red-500 text-white hover:bg-red-600"
                  : "bg-gray-500 text-white hover:bg-gray-600"
              }`}>
              {isAutoStepping ? "Stop" : "Auto-Step"}
            </button>
          </div>
          {isAutoStepping && (
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600 dark:text-gray-400 transition-colors">
                Speed:
              </label>
              <input
                type="range"
                min="500"
                max="5000"
                step="500"
                value={stepSpeed}
                onChange={(e) => setStepSpeed(Number(e.target.value))}
                className="flex-1"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400 w-20 transition-colors">
                {(stepSpeed / 1000).toFixed(1)}s
              </span>
            </div>
          )}
        </div>

        {/* Add Block Controls */}
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-700 dark:text-gray-300 transition-colors">
            Add Block
          </h3>
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Block ID (e.g., D1)"
              value={newBlockRoot}
              onChange={(e) => setNewBlockRoot(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition-colors"
            />
            <select
              value={newBlockParent}
              onChange={(e) => setNewBlockParent(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition-colors">
              <option value="">Select parent block</option>
              {availableBlocks.map((root) => (
                <option key={root} value={root}>
                  {root}
                </option>
              ))}
            </select>
            <select
              value={newBlockProposer}
              onChange={(e) => setNewBlockProposer(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition-colors">
              {validators.map((v) => (
                <option key={v.index} value={v.index}>
                  Validator {v.index}
                </option>
              ))}
            </select>
            <button
              onClick={handleAddBlock}
              disabled={!newBlockRoot || !newBlockParent}
              className="w-full px-4 py-2 bg-indigo-500 text-white rounded hover:bg-indigo-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed">
              Add Block
            </button>
          </div>
        </div>

        {/* Add Validator Controls */}
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-700 dark:text-gray-300 transition-colors">
            Add Validator
          </h3>
          <div className="space-y-2">
            <div>
              <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1 transition-colors">
                Effective Balance (ETH)
              </label>
              <input
                type="number"
                min="1"
                max="3200"
                step="1"
                value={newValidatorBalance}
                onChange={(e) =>
                  setNewValidatorBalance(Math.max(1, Number(e.target.value)))
                }
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition-colors"
                placeholder="32"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="newValidatorOnline"
                checked={newValidatorOnline}
                onChange={(e) => setNewValidatorOnline(e.target.checked)}
                className="w-4 h-4"
              />
              <label
                htmlFor="newValidatorOnline"
                className="text-sm text-gray-700 dark:text-gray-300 transition-colors">
                Start online
              </label>
            </div>
            <button
              onClick={handleAddValidator}
              disabled={newValidatorBalance <= 0}
              className="w-full px-4 py-2 bg-teal-500 text-white rounded hover:bg-teal-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed">
              Add Validator
            </button>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 transition-colors">
              New validator will be assigned index {validators.length}
            </div>
          </div>
        </div>

        {/* Current State */}
        <div className="space-y-2">
          <h3 className="font-semibold text-gray-700 dark:text-gray-300 transition-colors">
            Current State
          </h3>
          <div className="text-sm space-y-1 bg-gray-50 dark:bg-gray-900 p-3 rounded transition-colors">
            <div>
              Current Slot:{" "}
              <span className="font-mono font-bold">{currentSlot}</span>
            </div>
            <div>
              Total Blocks:{" "}
              <span className="font-mono">{availableBlocks.length}</span>
            </div>
            <div>
              Validators: <span className="font-mono">{validators.length}</span>
            </div>
            <div>
              Total Weight:{" "}
              <span className="font-mono">
                {validators.reduce((sum, v) => sum + v.effectiveBalance, 0)} ETH
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
