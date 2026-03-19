const submissions = [];
const reputations = new Map();

function sortByCreatedAtDesc(items) {
  return [...items].sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
}

export async function listSubmissionsLocal(limit = 25) {
  return sortByCreatedAtDesc(submissions).slice(0, limit);
}

export async function createSubmissionLocal(payload) {
  const now = new Date();
  const submission = {
    _id: `${payload.walletAddress}-${payload.challengeId}-${now.getTime()}`,
    ...payload,
    createdAt: now,
    updatedAt: now
  };

  submissions.unshift(submission);
  return submission;
}

export async function saveSubmissionLocal(submission) {
  submission.updatedAt = new Date();
  return submission;
}

export async function listVerifiedSkillsLocal() {
  return sortByCreatedAtDesc(submissions)
    .filter((submission) => submission.status === "verified")
    .map(({ walletAddress, skill, tokenUri, txHash, createdAt, _id }) => ({
      _id,
      walletAddress,
      skill,
      tokenUri,
      txHash,
      createdAt
    }));
}

export async function upsertReputationLocal({ walletAddress, skill, reputationDelta, latestTxHash }) {
  const existing = reputations.get(walletAddress) || {
    _id: walletAddress,
    walletAddress,
    reputation: 0,
    skills: [],
    latestTxHash: ""
  };

  const nextSkills = existing.skills.includes(skill) ? existing.skills : [...existing.skills, skill];
  const nextValue = {
    ...existing,
    reputation: existing.reputation + reputationDelta,
    skills: nextSkills,
    latestTxHash
  };

  reputations.set(walletAddress, nextValue);
  return nextValue;
}

export async function listReputationLocal(limit = 50) {
  return [...reputations.values()]
    .sort((left, right) => right.reputation - left.reputation)
    .slice(0, limit);
}
