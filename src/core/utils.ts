import type {
  BlockRoot,
  ChainState,
  Validator,
  LatestMessagesMap,
} from "./types";

/**
 * Calculates the vote weight (total ETH) supporting a given block.
 *
 * Vote weight = sum of all validators' effective balances whose latest message
 * is in the block's subtree (the block itself or any of its descendants).
 *
 * Algorithm:
 * 1. For each online validator, get their latest message (attestation)
 * 2. Walk up the parent chain from their latest message block
 * 3. If we reach the target block, the validator's vote is in its subtree
 * 4. Add the validator's effective balance to the total
 *
 * Example: If validator votes for C2 (child of B), they contribute to:
 * - Block C2's weight (direct vote)
 * - Block B's weight (C2 is descendant of B)
 * - Block A's weight (B is descendant of A)
 * - Genesis weight (A is descendant of genesis)
 */
export function getVoteWeightForBlock(
  blockRoot: BlockRoot,
  chain: ChainState,
  validators: Validator[],
  latestMessages: LatestMessagesMap
): number {
  let total = 0;
  for (const v of validators) {
    if (v.isOnline === false) continue; // Skip offline validators
    const msg = latestMessages[v.index];
    if (!msg) continue; // Skip validators with no latest message

    // Walk up the parent chain from validator's latest message
    // to check if it's in blockRoot's subtree
    let current: BlockRoot | null = msg.blockRoot;
    while (current !== null) {
      if (current === blockRoot) {
        //This validator's vote supports blockRoot
        total += v.effectiveBalance;
        break;
      }
      current = chain.parentMap[current] ?? null; // Move to parent
    }
  }
  return total;
}

export function getValidatorsVotingForBlock(
  blockRoot: BlockRoot,
  chain: ChainState,
  validators: Validator[],
  latestMessages: LatestMessagesMap
): number[] {
  const votingValidators: number[] = [];
  for (const v of validators) {
    if (v.isOnline === false) continue;
    const msg = latestMessages[v.index];
    if (!msg) continue;
    let current: BlockRoot | null = msg.blockRoot;
    while (current !== null) {
      if (current === blockRoot) {
        votingValidators.push(v.index);
        break;
      }
      current = chain.parentMap[current] ?? null;
    }
  }
  return votingValidators;
}

export function explainForkChoice(
  chain: ChainState,
  validators: Validator[],
  latestMessages: LatestMessagesMap,
  head: BlockRoot
): string[] {
  const explanation: string[] = [];
  explanation.push(`Starting from justified root: ${chain.justifiedRoot}`);

  let current: BlockRoot | null = chain.justifiedRoot;

  while (current !== null) {
    const children: BlockRoot[] = chain.children[current] ?? [];
    if (children.length === 0) {
      explanation.push(`Reached leaf block: ${current}`);
      break;
    }

    // Calculate weights for each child subtree
    type WeightResult = {
      root: BlockRoot;
      weight: number;
      votingValidators: number[];
    };
    const weights: WeightResult[] = children.map((child: BlockRoot) => {
      // Count validators whose latest message is in this child's subtree
      let weight = 0;
      const votingValidators: number[] = [];
      for (const v of validators) {
        if (v.isOnline === false) continue;
        const msg = latestMessages[v.index];
        if (!msg) continue;
        // Check if validator's vote is in child's subtree
        let check: BlockRoot | null = msg.blockRoot;
        while (check !== null) {
          if (check === child) {
            weight += v.effectiveBalance;
            votingValidators.push(v.index);
            break;
          }
          check = chain.parentMap[check] ?? null;
        }
      }
      return { root: child, weight, votingValidators };
    });

    // Sort by weight descending
    const sortedWeights: WeightResult[] = [...weights].sort(
      (a, b) => b.weight - a.weight
    );
    const best: WeightResult = sortedWeights[0];
    const losers: WeightResult[] = sortedWeights.slice(1);

    explanation.push(
      `At block ${current}, evaluating children: ${children.join(", ")}`
    );
    explanation.push("");

    // Show weights for all children
    for (const w of sortedWeights) {
      const isWinner = w.root === best.root;
      const status = isWinner ? "✓ WINNER" : "✗ Not selected";
      explanation.push(
        `  ${status} - ${w.root}: ${w.weight} ETH (validators: ${
          w.votingValidators.join(", ") || "none"
        })`
      );
    }

    explanation.push("");

    // Explain why the winner was chosen
    if (best.weight > 0) {
      explanation.push(
        `  → Selected ${best.root} with ${best.weight} ETH (highest vote weight)`
      );

      // Explain why losers weren't chosen
      for (const loser of losers) {
        if (loser.weight > 0) {
          const difference = best.weight - loser.weight;
          explanation.push(
            `  ✗ ${loser.root} not selected: ${loser.weight} ETH < ${best.weight} ETH (${difference} ETH less)`
          );
        } else {
          explanation.push(
            `  ✗ ${loser.root} not selected: 0 ETH (no validators voting for this branch)`
          );
        }
      }
    } else {
      explanation.push(`  (All weights are 0, stopping at ${current})`);
    }

    if (best.weight === 0 && children.length > 0) {
      break;
    }

    current = best.root;
    explanation.push("");
  }

  explanation.push(`Final head: ${head}`);
  return explanation;
}
