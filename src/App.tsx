import { useReducer } from "react";
import { simReducer, type SimulatorState } from "./state/simState";
import { createBasicScenario } from "./core/scenarios";
import { computeLmdGhostHead } from "./core/lmdGhost";
import { EnhancedBlockTreeView } from "./components/EnhancedBlockTreeView";
import { EnhancedValidatorTable } from "./components/EnhancedValidatorTable";
import { HeadInfo } from "./components/HeadInfo";
import { EnhancedControlsPanel } from "./components/EnhancedControlsPanel";
import { ForkChoiceExplanation } from "./components/ForkChoiceExplanation";
import { ThemeToggle } from "./components/ThemeToggle";
import "./App.css";

function initState(): SimulatorState {
  const scenario = createBasicScenario();
  const head = computeLmdGhostHead(
    scenario.chain,
    scenario.validators,
    scenario.latestMessages
  );
  const maxSlot = Math.max(
    ...Object.values(scenario.chain.blocks).map((b) => b.slot)
  );
  return {
    ...scenario,
    currentHead: head,
    currentSlot: maxSlot,
  };
}

function App() {
  const [state, dispatch] = useReducer(simReducer, undefined, initState);

  const handleAddBlock = (
    parentRoot: string,
    blockRoot: string,
    proposerIndex: number
  ) => {
    dispatch({
      type: "ADD_BLOCK",
      blockRoot,
      parentRoot,
      slot: state.currentSlot + 1,
      proposerIndex,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6 transition-colors">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2 transition-colors">
            LMD GHOST Consensus Protocol Simulator
          </h1>
          <p className="text-gray-600 dark:text-gray-300 text-lg transition-colors">
            Interactive fork choice rule visualization for Ethereum 2.0
          </p>
        </header>

        <EnhancedControlsPanel
          onLoadScenario={(scenario) =>
            dispatch({ type: "LOAD_SCENARIO", ...scenario })
          }
          onStepSlot={() => dispatch({ type: "STEP_SLOT" })}
          onAddBlock={handleAddBlock}
          onAddValidator={(effectiveBalance, isOnline) =>
            dispatch({
              type: "ADD_VALIDATOR",
              effectiveBalance,
              isOnline,
            })
          }
          currentSlot={state.currentSlot}
          availableBlocks={Object.keys(state.chain.blocks)}
          validators={state.validators}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <EnhancedBlockTreeView
              chain={state.chain}
              head={state.currentHead}
              validators={state.validators}
              latestMessages={state.latestMessages}
            />
            <ForkChoiceExplanation
              chain={state.chain}
              validators={state.validators}
              latestMessages={state.latestMessages}
              head={state.currentHead}
            />
          </div>
          <div>
            <HeadInfo
              head={state.currentHead}
              chain={state.chain}
              validators={state.validators}
              latestMessages={state.latestMessages}
              currentSlot={state.currentSlot}
            />
          </div>
        </div>

        <EnhancedValidatorTable
          validators={state.validators}
          availableBlocks={Object.keys(state.chain.blocks)}
          latestMessages={state.latestMessages}
          onChangeVote={(index, root) =>
            dispatch({
              type: "SET_MESSAGE",
              validatorIndex: index,
              blockRoot: root,
            })
          }
          onToggleOnline={(index) =>
            dispatch({ type: "TOGGLE_VALIDATOR_ONLINE", validatorIndex: index })
          }
        />
      </div>
    </div>
  );
}

export default App;
