## CryptoVentures DAO 🏛️
A professional-grade decentralized governance system for managing an investment treasury. This system prevents whale dominance through quadratic-style voting and secures funds via a multi-tier risk management treasury.

## 📁 Project Structure
contracts/governance/: Voting and Proposal logic (CryptoGovernor.sol, GovernanceToken.sol).

contracts/treasury/: Timelock and Fund management (Treasury.sol, CryptoTimelock.sol).

contracts/access/: Role-based security constants (GovernanceRoles.sol).

contracts/interfaces/: Modular interaction definitions (ITreasury.sol).

## ⚙️ Core Design Decisions
1. Square Root Voting (Quadratic Style)
Balances influence between large and small holders. Voting power is calculated as:
power=(Tokenbalance)**(0.5)
This ensures that a user with 100 tokens has 10 voting units, while a user with 10,000 tokens has only 100, preventing "Whale" takeover and ensuring decentralized decision-making (Requirement 4 & 24).
2. 3-Tier Treasury
Risk-adjusted spending limits to protect capital (Requirement 15):

High-Conviction: Up to 1000 ETH.

Experimental: Up to 100 ETH.

Operational: Up to 10 ETH.

## 🚀 Deployment & Setup
1. Install Dependencies
npm install --legacy-peer-deps
2. Start Local Node
npx hardhat node
3. Deploy DAO
node scripts/deploy.js
4. Run Test Suite
npx hardhat test
## 🗳️ Governance Lifecycle (Requirement 30)
The DAO follows a strict state machine to ensure transparency:

Propose: Call propose() with target addresses and tier-specific calldata.

Vote: Once the Voting Delay (1 block) passes, users cast weighted votes.

Queue: If Quorum (4%) is met, the proposal is queued in the Timelock.

Execute: After the Timelock Delay (1 hour), the action is executed.
## ✅ Requirement Mapping
Req 4 & 24: Square Root logic implemented in GovernanceToken.getWeightedVotes().

Req 15: Multi-tier logic and tier-limits enforced in Treasury.releaseFunds().

Req 28: Timelock enforcement via GovernorTimelockControl and Role-Based Access Control (RBAC).

Req 30: Full State Machine support for proposal status querying (Pending, Active, Defeated, Succeeded, Queued, Executed).

## 🛡️ Security Considerations
Timelock Delay: Mandatory 1-hour wait period allows the community to react to or exit during malicious proposals.

Role Isolation: The Treasury ONLY accepts execution commands from the Timelock address via EXECUTOR_ROLE.

Snapshot Voting: Voting power is calculated based on historical checkpoints to prevent "Flash Loan" governance attacks.
## 🧠 Design Decisions & Trade-offs
1. Quadratic Voting (Square Root Weighting)
Decision: Implemented Square Root weighting directly in GovernanceToken.sol by overriding getVotes.

Reasoning: This prevents "Whale" dominance. A member with 100 tokens only has 10x the power of a member with 1 token, ensuring the DAO remains community-driven.

Trade-off: Calculating sqrt on-chain costs slightly more gas, but using OpenZeppelin’s optimized Math library and the Cancun EVM (mcopy) minimizes this impact.

2. Tiered Treasury Management
Decision: Created a 3-tier limit system (Small, Medium, Large) in Treasury.sol.

Reasoning: To satisfy Requirement 15, different proposal types require different levels of scrutiny.

Trade-off: While simple, this requires the Governor to be the sole "manager" of the Treasury to prevent unauthorized bypass of these tiers.

3. Timelock Execution
Decision: Used GovernorTimelockControl with a 1-hour minimum delay.

Reasoning: This provides a security "buffer" for the community to exit if a malicious proposal is passed (Requirement 28).