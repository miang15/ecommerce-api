import mongoose, { Schema } from "mongoose";

const aiUsageSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    monthStart: {
      type: Date,
      required: true,
    },

    requestCount: {
      type: Number,
      default: 0,
    },

    inputTokens: {
      type: Number,
      default: 0,
    },

    outputTokens: {
      type: Number,
      default: 0,
    },

    totalTokens: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

aiUsageSchema.index({ userId: 1, monthStart: 1 }, { unique: true });

const AiUsage = mongoose.model("AiUsage", aiUsageSchema);

export default AiUsage;
