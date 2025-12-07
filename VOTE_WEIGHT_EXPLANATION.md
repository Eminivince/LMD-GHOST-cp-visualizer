# Vote Weight Calculation in LMD GHOST

## What is Vote Weight?

**Vote weight** is the total amount of ETH (effective balance) that supports a particular block or branch in the block tree. It represents how much "stake" is backing that block according to validators' latest attestations.

## How Vote Weight is Calculated

### The Core Concept

For any block `B`, its vote weight is calculated by:

1. **Iterate through all validators** (that are online)
2. **Check each validator's latest message** (their most recent attestation)
3. **Determine if that message is in block B's subtree**:
   - If the validator's latest message is block `B` itself, OR
   - If the validator's latest message is a descendant of block `B` (any block that has `B` as an ancestor)
4. **Sum up the effective balances** of all validators whose latest messages are in `B`'s subtree

### Key Insight: Subtree Voting

A validator voting for a descendant of block `B` is effectively voting for `B` too, because:

- If you vote for block `C2` which is a child of `B`, you're implicitly supporting the entire chain from genesis → `B` → `C2`
- This is why LMD GHOST is called "Latest Message Driven" - it only considers each validator's **most recent** vote

### Example Calculation

Consider this block tree:

```
G (genesis)
├── A
│   ├── B1
│   │   └── C1
│   └── B2
│       └── C2
```

Validators and their latest messages:

- Validator 0 (32 ETH): Latest message = C1
- Validator 1 (32 ETH): Latest message = C1
- Validator 2 (32 ETH): Latest message = C2
- Validator 3 (32 ETH): Latest message = C2

**Vote weights:**

- **Block G**: 128 ETH (all 4 validators, since C1 and C2 are both descendants of G)
- **Block A**: 128 ETH (all 4 validators, since C1 and C2 are both descendants of A)
- **Block B1**: 64 ETH (validators 0 and 1, since C1 is a descendant of B1)
- **Block B2**: 64 ETH (validators 2 and 3, since C2 is a descendant of B2)
- **Block C1**: 64 ETH (validators 0 and 1, since they voted directly for C1)
- **Block C2**: 64 ETH (validators 2 and 3, since they voted directly for C2)

### Code Implementation

The calculation happens in two places:

#### 1. `getVoteWeightForBlock()` in `core/utils.ts`

```typescript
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
    if (!msg) continue;

    // Walk up the chain from validator's vote to see if it reaches our block
    let current: BlockRoot | null = msg.blockRoot;
    while (current !== null) {
      if (current === blockRoot) {
        // Found it! This validator's vote is in blockRoot's subtree
        total += v.effectiveBalance;
        break;
      }
      current = chain.parentMap[current] ?? null; // Move to parent
    }
  }
  return total;
}
```

**Algorithm:**

- For each validator, start at their latest message block
- Walk up the parent chain
- If we reach the target block, add the validator's balance to the total
- This checks if the validator's vote is in the target block's subtree

#### 2. `weightForChildSubtree()` in `core/lmdGhost.ts`

This is used during fork choice to compare children:

```typescript
function weightForChildSubtree(
  childRoot: BlockRoot,
  validators: Validator[],
  latestMessages: LatestMessagesMap,
  parentMap: Record<BlockRoot, BlockRoot | null>
): number {
  let total = 0;
  for (const v of validators) {
    const msg = latestMessages[v.index];
    if (!msg) continue;
    // Check if validator's latest message is a descendant of childRoot
    if (isDescendant(msg.blockRoot, childRoot, parentMap)) {
      total += v.effectiveBalance;
    }
  }
  return total;
}
```

This uses `isDescendant()` which checks if a block is in another block's subtree by walking up the parent chain.

### How LMD GHOST Uses Vote Weight

During fork choice:

1. Start at the justified root
2. At each block, look at its children
3. Calculate vote weight for each child's **entire subtree**
4. Choose the child with the **highest vote weight**
5. Move to that child and repeat
6. Stop when you reach a leaf (no children) → that's the head

### Important Notes

1. **Only Latest Messages Count**: Each validator only contributes once, based on their most recent attestation
2. **Subtree Inclusion**: A validator voting for any descendant counts toward all ancestors
3. **Offline Validators**: Validators marked as offline don't contribute to vote weights
4. **Effective Balance**: The weight is based on the validator's `effectiveBalance` (typically 32 ETH in real Ethereum)

