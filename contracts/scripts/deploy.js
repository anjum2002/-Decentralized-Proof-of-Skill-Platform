async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with:", deployer.address);

  const SkillNFT = await ethers.getContractFactory("SkillNFT");
  const skillNFT = await SkillNFT.deploy(deployer.address);
  await skillNFT.waitForDeployment();

  const ChallengeVerification = await ethers.getContractFactory("ChallengeVerification");
  const challengeVerification = await ChallengeVerification.deploy(deployer.address);
  await challengeVerification.waitForDeployment();

  const ReputationManager = await ethers.getContractFactory("ReputationManager");
  const reputationManager = await ReputationManager.deploy(deployer.address);
  await reputationManager.waitForDeployment();

  console.log("SkillNFT:", await skillNFT.getAddress());
  console.log("ChallengeVerification:", await challengeVerification.getAddress());
  console.log("ReputationManager:", await reputationManager.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
