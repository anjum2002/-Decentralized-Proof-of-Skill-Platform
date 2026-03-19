import mongoose from "mongoose";

const challengeSubmissionSchema = new mongoose.Schema(
  {
    walletAddress: {
      type: String,
      required: true,
      lowercase: true,
      index: true
    },
    challengeId: {
      type: String,
      required: true
    },
    skill: {
      type: String,
      required: true
    },
    submissionUrl: {
      type: String,
      required: true
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    status: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending"
    },
    verificationHash: String,
    tokenUri: String,
    txHash: String
  },
  {
    timestamps: true
  }
);

export default mongoose.model("ChallengeSubmission", challengeSubmissionSchema);
