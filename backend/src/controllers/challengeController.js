import { keccak256, toUtf8Bytes } from "ethers";

import ChallengeSubmission from "../models/ChallengeSubmission.js";
import UserReputation from "../models/UserReputation.js";
import { isDatabaseConnected } from "../config/database.js";
import { uploadSkillMetadata } from "../services/ipfsService.js";
import {
  mintSkillNft,
  recordVerification,
  updateOnChainReputation
} from "../services/blockchainService.js";
import {
  createSubmissionLocal,
  listSubmissionsLocal,
  saveSubmissionLocal,
  upsertReputationLocal
} from "../store/localStore.js";

function determineStatus(score) {
  if (score >= 70) {
    return "verified";
  }

  return "rejected";
}

export async function listSubmissions(_request, response) {
  const submissions = isDatabaseConnected()
    ? await ChallengeSubmission.find().sort({ createdAt: -1 }).limit(25)
    : await listSubmissionsLocal(25);

  response.json({ submissions });
}

export async function submitChallenge(request, response) {
  try {
    const { walletAddress, challengeId, skill, submissionUrl, score } = request.body;

    if (!walletAddress || !challengeId || !skill || !submissionUrl || score === undefined) {
      return response.status(400).json({ message: "Missing required fields." });
    }

    const normalizedWallet = walletAddress.toLowerCase();
    const numericScore = Number(score);
    const status = determineStatus(numericScore);
    const verificationHash = keccak256(
      toUtf8Bytes(`${normalizedWallet}:${challengeId}:${skill}:${submissionUrl}:${numericScore}`)
    );

    const submissionPayload = {
      walletAddress: normalizedWallet,
      challengeId,
      skill,
      submissionUrl,
      score: numericScore,
      status,
      verificationHash
    };

    const submission = isDatabaseConnected()
      ? await ChallengeSubmission.create(submissionPayload)
      : await createSubmissionLocal(submissionPayload);

    if (status === "verified") {
      const { tokenUri } = await uploadSkillMetadata({
        walletAddress: normalizedWallet,
        skill,
        challengeId,
        score: numericScore
      });

      const verificationResult = await recordVerification({
        submissionHash: verificationHash,
        walletAddress: normalizedWallet,
        challengeId,
        skill,
        score: numericScore
      });

      const mintResult = await mintSkillNft({
        walletAddress: normalizedWallet,
        skill,
        tokenUri
      });

      const reputationDelta = Math.max(numericScore - 50, 10);
      const reputationResult = isDatabaseConnected()
        ? await UserReputation.findOneAndUpdate(
            { walletAddress: normalizedWallet },
            {
              $addToSet: { skills: skill },
              $inc: { reputation: reputationDelta },
              latestTxHash: mintResult.txHash
            },
            { upsert: true, new: true }
          )
        : await upsertReputationLocal({
            walletAddress: normalizedWallet,
            skill,
            reputationDelta,
            latestTxHash: mintResult.txHash
          });

      await updateOnChainReputation({
        walletAddress: normalizedWallet,
        score: reputationResult.reputation
      });

      submission.tokenUri = tokenUri;
      submission.txHash = verificationResult.txHash;

      if (isDatabaseConnected()) {
        await submission.save();
      } else {
        await saveSubmissionLocal(submission);
      }
    }

    return response.status(201).json({
      message:
        status === "verified"
          ? "Submission verified. Skill NFT and reputation update queued."
          : "Submission recorded but did not meet verification threshold.",
      submission
    });
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
}
