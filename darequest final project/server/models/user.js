import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        fullName: { type: String, required: true },
        email: { type: String, required: true },
        password: { type: String, required: true },
        phone: { type: String },
        location: { type: String, default: "Muscat, Oman" },
        gender: { type: String },
        dateOfBirth: { type: Date },
        agreeTerms: { type: Boolean, default: false },
        isAdmin: { type: Boolean, default: false },
        isActive: { type: Boolean, default: true },
        totalPoints: { type: Number, default: 0 },
        questsCompleted: { type: Number, default: 0 },
        level: { type: Number, default: 0 },
        streak: { type: Number, default: 0 },
        lastActiveDate: { type: Date, default: null }
    },
    {
        versionKey: false
    }
)

const userModel = new mongoose.model("users", userSchema, "users")

export default userModel
