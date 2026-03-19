import mongoose from "mongoose";

const userReputationSchema = new mongoose.Schema(
  {
    walletAddress: {
      type: String,
      required: true,
      unique: true,
      lowercase: true
    },
    reputation: {
      type: Number,
      default: 0
    },
    skills: {
      type: [String],
      default: []
    },
    latestTxHash: String
  },
  {
    timestamps: true
  }
);

export default mongoose.model("UserReputation", userReputationSchema);
