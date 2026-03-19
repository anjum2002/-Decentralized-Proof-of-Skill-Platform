import axios from "axios";

function hasRealPinataJwt(value) {
  if (!value) {
    return false;
  }

  const normalized = value.trim();
  return normalized.length > 0 && normalized !== "your_pinata_jwt";
}

export async function uploadSkillMetadata({ walletAddress, skill, challengeId, score }) {
  const gateway = process.env.IPFS_GATEWAY || "https://ipfs.io/ipfs/";
  const pinataJwt = process.env.PINATA_JWT;

  const metadata = {
    name: `${skill} Skill Badge`,
    description: `Verified proof-of-skill for ${skill}.`,
    attributes: [
      { trait_type: "wallet", value: walletAddress },
      { trait_type: "challengeId", value: challengeId },
      { trait_type: "score", value: score }
    ]
  };

  if (!hasRealPinataJwt(pinataJwt)) {
    return {
      tokenUri: `${gateway}demo-skill-metadata.json`,
      metadata
    };
  }

  try {
    const response = await axios.post(
      "https://api.pinata.cloud/pinning/pinJSONToIPFS",
      metadata,
      {
        headers: {
          Authorization: `Bearer ${pinataJwt}`,
          "Content-Type": "application/json"
        }
      }
    );

    return {
      tokenUri: `${gateway}${response.data.IpfsHash}`,
      metadata
    };
  } catch (error) {
    if (error.response?.status === 401) {
      return {
        tokenUri: `${gateway}demo-skill-metadata.json`,
        metadata
      };
    }

    throw error;
  }
}
