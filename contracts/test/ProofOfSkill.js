const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Proof-of-Skill contracts", function () {
  async function deployContracts() {
    const [owner, user, operator] = await ethers.getSigners();

    const SkillNFT = await ethers.getContractFactory("SkillNFT");
    const skillNFT = await SkillNFT.deploy(owner.address);

    const ChallengeVerification = await ethers.getContractFactory("ChallengeVerification");
    const verification = await ChallengeVerification.deploy(owner.address);

    const ReputationManager = await ethers.getContractFactory("ReputationManager");
    const reputation = await ReputationManager.deploy(owner.address);

    return { owner, user, operator, skillNFT, verification, reputation };
  }

  it("mints a skill NFT", async function () {
    const { skillNFT, user } = await deployContracts();

    await expect(skillNFT.mintSkill(user.address, "Solidity", "ipfs://skill-metadata"))
      .to.emit(skillNFT, "SkillMinted")
      .withArgs(user.address, 1n, "Solidity", "ipfs://skill-metadata");
  });

  it("records verified submissions", async function () {
    const { verification, user, operator } = await deployContracts();
    const submissionHash = ethers.keccak256(ethers.toUtf8Bytes("submission-1"));

    await verification.setVerifier(operator.address, true);
    await verification
      .connect(operator)
      .verifySubmission(submissionHash, user.address, "challenge-001", "React", 90);

    const entry = await verification.verifications(submissionHash);
    expect(entry.user).to.equal(user.address);
    expect(entry.approved).to.equal(true);
  });

  it("updates user reputation", async function () {
    const { reputation, user, operator } = await deployContracts();

    await reputation.setOperator(operator.address, true);
    await reputation.connect(operator).updateReputation(user.address, 150);

    expect(await reputation.reputation(user.address)).to.equal(150);
  });
});
