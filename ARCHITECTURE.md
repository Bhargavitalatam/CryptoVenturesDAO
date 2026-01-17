## 🏗 CryptoVentures DAO: Protocol Architecture
This document outlines the technical design, security model, and interaction flow of the CryptoVentures Governance protocol.
# System Overview
The DAO is built on a modular architecture using the OpenZeppelin v5.2 Governor standard, optimized for the Ethereum Cancun hardfork. It consists of three primary layers:

1. Governance Layer: The decision-making engine.

2. Token Layer: The identity and voting weight system.

3. Execution Layer: The treasury and timelock security buffer.

# Technical Component Breakdown
1. Governance Token (GovernanceToken.sol)
Standard: ERC20 with ERC20Votes and ERC20Permit.

Weighted Voting (Req 22): Implements Quadratic Voting logic.

Mechanism: Overrides getVotes() to return weight= (balance)**(0.5)

Purpose: To diminish the influence of "Whales" and promote a more democratic, pluralistic governance structure.

2. The Governor (CryptoGovernor.sol)
Standard: Governor, GovernorSettings, GovernorCountingSimple.

State Machine (Req 30): Manages the full proposal lifecycle:

Pending → Active → Succeeded → Queued → Executed.

Quorum: Set to 4% of the total supply to ensure proposals only pass with significant community backing.

3. The Treasury & Timelock (Treasury.sol & CryptoTimelock.sol)
Tiered Spending (Req 15): The Treasury implements three distinct tiers for fund allocation:

Small: < 1000 ETH

Medium: < 5000 ETH

Large: > 5000 ETH

Security (Req 28): All successful proposals must pass through the TimelockController with a 1-hour delay, allowing the community to react to potentially malicious executions.
# Interaction Flow
1. Staking: Users acquire CVT tokens and delegate to themselves to activate their voting power.

2. Proposal: A member submits a proposal. The Governor checks if the proposer meets the proposalThreshold.

3. Voting: Members cast votes. The system calculates the square root of their delegated balance at the snapshot block.

4. Queueing: If the proposal reaches Quorum and receives a majority of "For" votes, it is sent to the Timelock.

5. Execution: After the 1-hour delay, any user can trigger the execute function to release funds from the Treasury.

# Interaction Flow
1. Staking: Users acquire CVT tokens and delegate to themselves to activate their voting power.

2. Proposal: A member submits a proposal. The Governor checks if the proposer meets the proposalThreshold.

3. Voting: Members cast votes. The system calculates the square root of their delegated balance at the snapshot block.

4. Queueing: If the proposal reaches Quorum and receives a majority of "For" votes, it is sent to the Timelock.

5. Execution: After the 1-hour delay, any user can trigger the execute function to release funds from the Treasury.

# Security Considerations
1. Cancun Optimization: Using the mcopy opcode via Solidity 0.8.24 and EVM target cancun ensures the lowest possible gas costs for memory operations during vote counting.

2. Ownership: The Treasury is owned exclusively by the Timelock. Neither the Deployer nor the Governor can move funds without a successful community vote.

3. Snapshotting: Voting power is determined by the balance at the time the proposal was created to prevent "Flash Loan" attacks.