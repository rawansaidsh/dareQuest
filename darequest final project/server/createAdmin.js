import mongoose from "mongoose"
import dotenv from "dotenv/config"
import bcrypt from "bcrypt"
import userModel from "./models/user.js"

const createAdmin = async () => {
    try {
        if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
            console.log("Add ADMIN_EMAIL and ADMIN_PASSWORD to the .env file first !")
            return
        }
        if (process.env.ADMIN_PASSWORD.length < 8) {
            console.log("ADMIN_PASSWORD must be at least 8 characters !")
            return
        }

        await mongoose.connect(process.env.DB_URI)

        const myResult = await userModel.findOne({ email: process.env.ADMIN_EMAIL })
        if (myResult) {
            console.log("This admin email already exists !")
        } else {
            const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10)
            const newAdmin = new userModel({
                fullName: process.env.ADMIN_NAME || "DareQuest Admin",
                email: process.env.ADMIN_EMAIL,
                password: hashedPassword,
                agreeTerms: true,
                isAdmin: true,
                isActive: true
            })
            await newAdmin.save()
            console.log("Admin account created !")
        }
    } catch (err) {
        console.log(err)
    } finally {
        await mongoose.disconnect()
    }
}

createAdmin()
