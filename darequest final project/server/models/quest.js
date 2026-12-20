import mongoose from "mongoose";

const questSchema = new mongoose.Schema(
    {
        questId: { type: Number, required: true },
        title: { type: String, required: true },
        category: { type: String, default: "Explore" },
        city: { type: String, required: true },
        checkpoint: { type: String, required: true },
        description: { type: String },
        requirement: { type: String, required: true },
        points: { type: Number, default: 250 },
        locLat: { type: Number, required: true },
        locLng: { type: Number, required: true },
        isActive: { type: Boolean, default: true },
        createdAt: { type: Date, default: Date.now }
    },
    {
        versionKey: false
    }
)

const questModel = new mongoose.model("quests", questSchema, "quests")

export default questModel
