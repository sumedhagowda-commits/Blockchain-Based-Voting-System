const hre = require("hardhat");

async function main() {
  const [admin] = await hre.ethers.getSigners();

  const electionName = "University Student Council Demo";
  const votingDuration = 300; // 5 minutes; testnet/local demo only

  console.log("Deploying from admin:", admin.address);

  const VotingSystem = await hre.ethers.getContractFactory("VotingSystem");
  const votingSystem = await VotingSystem.deploy(electionName, votingDuration);

  await votingSystem.waitForDeployment();

  console.log("VotingSystem deployed to:", await votingSystem.getAddress());
  console.log("Election:", electionName);
  console.log("Voting duration:", votingDuration, "seconds");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
