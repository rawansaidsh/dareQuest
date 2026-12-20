import mongoose from "mongoose";

// Which player joined which quest
const joinSchema = new mongoose.Schema(
    {
        userEmail: { type: String, required: true },
        questId: { type: Number, required: true },
        joinedAt: { type: Date, default: Date.now },
        isVerified: { type: Boolean, default: false },
        distance: { type: Number, default: null },
        verifiedAt: { type: Date, default: null }
    },
    {
        versionKey: false
    }
)

const joinModel = new mongoose.model("joins", joinSchema, "joins")

export default joinModel
