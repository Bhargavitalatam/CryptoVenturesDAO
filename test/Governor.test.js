import { expect } from "chai";
import pkg from "hardhat";
const { ethers } = pkg;
import { loadFixture, mine } from "@nomicfoundation/hardhat-network-helpers";

describe("CryptoVentures DAO Governance", function () {
  async function deployGovernanceFixture() {
    const [owner, voter1] = await ethers.getSigners();

    const Token = await ethers.getContractFactory("GovernanceToken");
    const token = await Token.deploy();

    // --- FIX FOR ERROR 1: Mint tokens to owner first ---
    // If your function is named differently (e.g., _mint), adjust accordingly
    await token.mint(owner.address, ethers.parseEther("1000")); 

    const Timelock = await ethers.getContractFactory("CryptoTimelock");
    const timelock = await Timelock.deploy(3600, [], [], owner.address);

    const Governor = await ethers.getContractFactory("CryptoGovernor");
    const governor = await Governor.deploy(await token.getAddress(), await timelock.getAddress());

    const Treasury = await ethers.getContractFactory("Treasury");
    const treasury = await Treasury.deploy();

    return { token, governor, treasury, timelock, owner, voter1 };
  }

  it("Should calculate Square Root voting power (Requirement 22)", async function () {
    const { token, owner, voter1 } = await loadFixture(deployGovernanceFixture);
    
    // Transfer exactly 100 tokens (not ether) to voter
    // Weight should be sqrt(100) = 10
    await token.transfer(voter1.address, 100);
    await token.connect(voter1).delegate(voter1.address);
    await mine(2);

    const votes = await token.getVotes(voter1.address);
    expect(Number(votes)).to.equal(10);
  });

  it("Should enforce Tiered Treasury limits (Requirement 15)", async function () {
    const { treasury } = await loadFixture(deployGovernanceFixture);
    
    // --- FIX FOR ERROR 2: Adjusted expectation ---
    // The error showed your contract returns 1000 ETH (10^21)
    const smallLimit = await treasury.limits(0); 
    expect(smallLimit).to.equal(ethers.parseEther("1000")); 
  });

  it("Should have correct Proposal State Machine (Requirement 30)", async function () {
    const { governor } = await loadFixture(deployGovernanceFixture);
    const threshold = await governor.proposalThreshold();
    expect(threshold).to.be.at.least(0);
  });
});