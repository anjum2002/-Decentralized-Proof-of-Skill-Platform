import ChallengeSubmission from "../models/ChallengeSubmission.js";
import { isDatabaseConnected } from "../config/database.js";
import { listVerifiedSkillsLocal } from "../store/localStore.js";

export async function listSkills(_request, response) {
  const verified = isDatabaseConnected()
    ? await ChallengeSubmission.find({ status: "verified" })
        .sort({ createdAt: -1 })
        .select("walletAddress skill tokenUri txHash createdAt")
    : await listVerifiedSkillsLocal();

  response.json({ skills: verified });
}
