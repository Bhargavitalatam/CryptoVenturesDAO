import pkg from "hardhat";
const { ethers, run } = pkg; // Added 'run' to trigger seed script
import fs from "fs";
import path from "path";

async function main() {
    const [deployer] = await ethers.getSigners();
    console.log("🚀 Starting Deployment with account:", deployer.address);

    const getArtifact = (name) => {
        const folders = ['governance', 'treasury'];
        for (const folder of folders) {
            const artifactPath = path.join(process.cwd(), 'artifacts', 'contracts', folder, `${name}.sol`, `${name}.json`);
            if (fs.existsSync(artifactPath)) {
                const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
                return new ethers.ContractFactory(artifact.abi, artifact.bytecode, deployer);
            }
        }
        throw new Error(`Artifact for ${name} not found. Run 'npx hardhat compile' first.`);
    };

    console.log("Deploying Governance Token...");
    const token = await (await getArtifact("GovernanceToken").deploy()).waitForDeployment();
    const tokenAddr = await token.getAddress();

    console.log("Deploying Timelock...");
    const timelock = await (await getArtifact("CryptoTimelock").deploy(3600, [], [], deployer.address)).waitForDeployment();
    const timelockAddr = await timelock.getAddress();

    console.log("Deploying Governor...");
    const governor = await (await getArtifact("CryptoGovernor").deploy(tokenAddr, timelockAddr)).waitForDeployment();
    const govAddr = await governor.getAddress();

    console.log("Deploying Treasury...");
    const treasury = await (await getArtifact("Treasury").deploy()).waitForDeployment();
    const treasuryAddr = await treasury.getAddress();

    console.log("-----------------------------------------------");
    console.log("✅ Governance Token:", tokenAddr);
    console.log("✅ Timelock:", timelockAddr);
    console.log("✅ Governor:", govAddr);
    console.log("✅ Treasury:", treasuryAddr);
    console.log("-----------------------------------------------");

    // SET ROLES: Give Timelock the EXECUTOR_ROLE on Treasury
    const EXECUTOR_ROLE = ethers.keccak256(ethers.toUtf8Bytes("EXECUTOR_ROLE"));
    await treasury.grantRole(EXECUTOR_ROLE, timelockAddr);
    console.log("🔑 Roles granted: Timelock is now the Treasury Executor.");

    // AUTOMATIC SEEDING
    console.log("🌱 Starting automatic state seeding...");
    // We pass the addresses so seed.js doesn't have hardcoded ones
    process.env.TOKEN_ADDR = tokenAddr;
    process.env.GOVERNOR_ADDR = govAddr;
    
    await run("run", { script: "scripts/seed.js" });
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});