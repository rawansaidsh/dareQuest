import mongoose from "mongoose";

// Proof uploaded by a player for a quest
const submissionSchema = new mongoose.Schema(
    {
        userEmail: { type: String, required: true },
        userName: { type: String, required: true },
        questId: { type: Number, required: true },
        questTitle: { type: String, required: true },
        fileName: { type: String, required: true },
        photo: { type: String, default: "" }, // the uploaded image (saved as text)
        status: { type: String, default: "pending" },
        isApproved: { type: Boolean, default: false },
        pointsAwarded: { type: Number, default: 0 },
        submittedAt: { type: Date, default: Date.now }
    },
    {
        versionKey: false
    }
)

const submissionModel = new mongoose.model("submissions", submissionSchema, "submissions")

export default submissionModel
