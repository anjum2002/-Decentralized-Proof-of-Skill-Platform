import { Contract, JsonRpcProvider, Wallet } from "ethers";

const skillNftAbi = [
  "function mintSkill(address user, string skill, string tokenUri) external returns (uint256)"
];
const verificationAbi = [
  "function verifySubmission(bytes32 submissionHash, address user, string challengeId, string skill, uint256 score) external"
];
const reputationAbi = [
  "function updateReputation(address user, uint256 newScore) external"
];

function hasRealRpcUrl(value) {
  if (!value) {
    return false;
  }

  const normalized = value.trim();
  return normalized.length > 0 && !normalized.includes("YOUR_KEY");
}

function hasRealPrivateKey(value) {
  if (!value) {
    return false;
  }

  const normalized = value.trim();
  return normalized.length > 0 && normalized !== "your_private_key";
}

function canWriteToBlockchain() {
  return hasRealRpcUrl(process.env.RPC_URL) && hasRealPrivateKey(process.env.DEPLOYER_PRIVATE_KEY);
}

function getSigner() {
  if (!canWriteToBlockchain()) {
    throw new Error("RPC_URL and DEPLOYER_PRIVATE_KEY are required for blockchain writes.");
  }

  const provider = new JsonRpcProvider(process.env.RPC_URL);
  return new Wallet(process.env.DEPLOYER_PRIVATE_KEY, provider);
}

export async function recordVerification({ submissionHash, walletAddress, challengeId, skill, score }) {
  const address = process.env.CHALLENGE_VERIFIER_ADDRESS;

  if (
    !address ||
    address === "0x0000000000000000000000000000000000000000" ||
    !canWriteToBlockchain()
  ) {
    return { txHash: "verification-pending-local-config" };
  }

  const contract = new Contract(address, verificationAbi, getSigner());
  const tx = await contract.verifySubmission(submissionHash, walletAddress, challengeId, skill, score);
  await tx.wait();
  return { txHash: tx.hash };
}

export async function mintSkillNft({ walletAddress, skill, tokenUri }) {
  const address = process.env.SKILL_NFT_ADDRESS;

  if (!address || address === "0x0000000000000000000000000000000000000000" || !canWriteToBlockchain()) {
    return { txHash: "mint-pending-local-config" };
  }

  const contract = new Contract(address, skillNftAbi, getSigner());
  const tx = await contract.mintSkill(walletAddress, skill, tokenUri);
  await tx.wait();
  return { txHash: tx.hash };
}

export async function updateOnChainReputation({ walletAddress, score }) {
  const address = process.env.REPUTATION_MANAGER_ADDRESS;

  if (
    !address ||
    address === "0x0000000000000000000000000000000000000000" ||
    !canWriteToBlockchain()
  ) {
    return { txHash: "reputation-pending-local-config" };
  }

  const contract = new Contract(address, reputationAbi, getSigner());
  const tx = await contract.updateReputation(walletAddress, score);
  await tx.wait();
  return { txHash: tx.hash };
}
