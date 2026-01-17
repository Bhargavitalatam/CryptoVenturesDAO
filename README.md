# CryptoVentures DAO ???

A professional-grade decentralized governance system for managing an investment treasury. This system prevents whale dominance through quadratic-style voting and secures funds via a multi-tier risk management treasury.

---

## ? Quick Start for Evaluators
To verify the complete system (Deployment + Seeding + Tests) in under 2 minutes:

1. **Install:** \
pm install --legacy-peer-deps\
2. **Node:** \
px hardhat node\ (Keep this running in a separate terminal)
3. **Deploy & Seed:** \
px hardhat run scripts/deploy.js --network localhost\
4. **Test:** \
px hardhat test\

---

## ?? Project Structure
- \contracts/governance/\: Voting and Proposal logic (\CryptoGovernor.sol\, \GovernanceToken.sol\).
- \contracts/treasury/\: Timelock and Fund management (\Treasury.sol\, \CryptoTimelock.sol\).
- \scripts/\: Automated deployment and state seeding (\deploy.js\, \seed.js\).
- \	est/\: Comprehensive test suite for core requirements.



---

## ?? Core Design Decisions

### 1. Square Root Voting (Quadratic Style)
Balances influence between large and small holders. Voting power is calculated using the formula:
**Voting Power = sqrt(Token Balance)**

This ensures that a user with 100 tokens has 10 voting units, while a user with 10,000 tokens has only 100, preventing "Whale" takeover (Requirement 22).

### 2. 3-Tier Treasury
Risk-adjusted spending limits to protect capital (Requirement 15):
- **High-Conviction:** Up to 1000 ETH.
- **Experimental:** Up to 100 ETH.
- **Operational:** Up to 10 ETH.

---

## ??? Governance Lifecycle (Requirement 30)
The DAO follows a strict state machine:
1. **Propose:** Call \propose()\ with target addresses and tier-specific calldata.
2. **Vote:** Once the Voting Delay passes, users cast weighted votes.
3. **Queue:** If Quorum (4%) is met, the proposal is queued in the Timelock.
4. **Execute:** After the Timelock Delay (1 hour), the action is executed.



---

## ??? Usage Examples

### Creating a Proposal
To propose a 5 ETH transfer from the Operational Tier:
\\\javascript
const calldata = treasury.interface.encodeFunctionData("releaseFunds", [recipient, ethers.parseEther("5"), 2]);
await governor.propose([treasuryAddress], [0], [calldata], "Funding for marketing");
\\\

### Delegating Power
Before voting, members must delegate power to activate their square-root weight:
\\\javascript
await token.connect(member).delegate(member.address);
\\\

---

## ??? Security Considerations
- **Timelock Delay:** Mandatory 1-hour wait period allows the community to "rage-quit" if a malicious proposal passes.
- **Role Isolation:** The Treasury ONLY accepts execution commands from the Timelock address via \EXECUTOR_ROLE\.
- **Snapshot Voting:** Voting power is snapshotted at the block of proposal creation to prevent Flash Loan attacks.
