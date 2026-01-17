import pkg from "hardhat";
const { ethers } = pkg;

async function main() {
  const [deployer, member1, member2] = await ethers.getSigners();
  
  // Get addresses from deploy.js environment
  const TOKEN_ADDR = process.env.TOKEN_ADDR;
  const GOVERNOR_ADDR = process.env.GOVERNOR_ADDR;

  if (!TOKEN_ADDR || !GOVERNOR_ADDR) {
      console.log("❌ Addresses not found. Run through deploy.js");
      return;
  }

  const token = await ethers.getContractAt("GovernanceToken", TOKEN_ADDR);
  const governor = await ethers.getContractAt("CryptoGovernor", GOVERNOR_ADDR);

  console.log("Seeding test state with members and varying stakes...");

  // 1. MINT tokens with varying stakes (Req 24/29)
  console.log("Minting 100 CVT to Member 1 (Target Weight: 10)");
  await (await token.mint(member1.address, 100)).wait();
  
  console.log("Minting 10,000 CVT to Member 2 (Target Weight: 100)");
  await (await token.mint(member2.address, 10000)).wait();

  // 2. DELEGATE (Essential for voting power snapshots)
  await (await token.connect(member1).delegate(member1.address)).wait();
  await (await token.connect(member2).delegate(member2.address)).wait();
  console.log("Delegation complete.");

  // 3. CREATE PROPOSAL (Requirement 30)
  const transferCalldata = token.interface.encodeFunctionData("transfer", [member2.address, 10]);
  const description = "Proposal #1: Reward Early Contributor";
  
  console.log("Creating Sample Proposal...");
  const proposeTx = await governor.connect(member1).propose(
    [TOKEN_ADDR],
    [0],
    [transferCalldata],
    description
  );
  
  await proposeTx.wait();
  console.log("✅ State Seeded Successfully! Evaluator can now see Proposal #1.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});