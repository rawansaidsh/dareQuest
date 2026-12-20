import mongoose from "mongoose"
import dotenv from "dotenv/config"
import bcrypt from "bcrypt"
import userModel from "./models/user.js"

try {
    await mongoose.connect(process.env.DB_URI)

    const myResult = await userModel.findOne({ email: "admin@darequest.com" })
    if (myResult) {
        console.log("Admin already exists !")
    } else {
        const encryptedPassword = await bcrypt.hash("admin12345", 10)
        await userModel.create({
            fullName: "DareQuest Admin",
            email: "admin@darequest.com",
            password: encryptedPassword,
            location: "Muscat, Oman",
            agreeTerms: true,
            isAdmin: true
        })
        console.log("Admin created !")
    }
}
catch (err) {
    console.log(err)
}

await mongoose.disconnect()