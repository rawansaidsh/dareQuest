// Run with: npm run seed
// WARNING: this deletes everything in the 4 collections, then adds the starting data
// (at least 5 documents per collection - needed by the handbook)

import mongoose from "mongoose"
import dotenv from "dotenv/config"
import bcrypt from "bcrypt"
import fs from "fs"

import userModel from "./models/user.js"
import questModel from "./models/quest.js"
import joinModel from "./models/join.js"
import submissionModel from "./models/submission.js"


// Returns the date "n" days before today
const daysAgo = (n) => {
    const d = new Date()
    d.setDate(d.getDate() - n)
    return d
}

try {
    await mongoose.connect(process.env.DB_URI)
    console.log("MongoDB Connected !")

    // Same starting password for every demo account
    const hashedPassword = await bcrypt.hash("password123", 10)

    // Admin account (password: admin12345) - signs in on the Admin sign in page
    const adminPassword = await bcrypt.hash("admin12345", 10)

    // A sample photo for the starting submissions (turned into text, like the app does)
    const samplePhoto = "data:image/jpeg;base64," + fs.readFileSync("./sample-proof.jpg").toString("base64")

    const users = [
        {
            fullName: "DareQuest Admin", email: "admin@darequest.example", password: adminPassword,
            phone: "+968 9000 1111", location: "Muscat, Oman", gender: "Female",
            dateOfBirth: new Date("1995-01-01"), agreeTerms: true, isAdmin: true, isActive: true,
            totalPoints: 0, questsCompleted: 0, level: 0, streak: 0, lastActiveDate: null
        },
        {
            fullName: "Rawan Said", email: "rawan@example.com", password: hashedPassword,
            phone: "+968 9000 0000", location: "Muscat, Oman", gender: "Female",
            dateOfBirth: new Date("2003-04-12"), agreeTerms: true, isAdmin: false, isActive: true,
            totalPoints: 1240, questsCompleted: 18, level: 12, streak: 7, lastActiveDate: daysAgo(1)
        },
        {
            fullName: "Ahmed Nasser", email: "ahmed@example.com", password: hashedPassword,
            phone: "+968 9111 2222", location: "Muscat, Oman", gender: "Male",
            dateOfBirth: new Date("2002-09-30"), agreeTerms: true, isAdmin: false,
            totalPoints: 980, questsCompleted: 12, level: 9, streak: 3, lastActiveDate: daysAgo(2)
        },
        {
            fullName: "Maha Al Balushi", email: "maha@example.com", password: hashedPassword,
            phone: "+968 9333 4444", location: "Seeb, Oman", gender: "Female",
            dateOfBirth: new Date("2004-01-18"), agreeTerms: true, isAdmin: false,
            totalPoints: 825, questsCompleted: 10, level: 8, streak: 2, lastActiveDate: daysAgo(3)
        },
        {
            fullName: "Salim Al Hinai", email: "salim@example.com", password: hashedPassword,
            phone: "+968 9555 6666", location: "Muscat, Oman", gender: "Male",
            dateOfBirth: new Date("2001-06-05"), agreeTerms: true, isAdmin: false,
            totalPoints: 450, questsCompleted: 4, level: 4, streak: 1, lastActiveDate: daysAgo(5)
        },
        {
            fullName: "Aisha Al Rawahi", email: "aisha@example.com", password: hashedPassword,
            phone: "+968 9777 8888", location: "Muttrah, Oman", gender: "Female",
            dateOfBirth: new Date("2005-11-22"), agreeTerms: true, isAdmin: false, isActive: false,
            totalPoints: 250, questsCompleted: 1, level: 2, streak: 1, lastActiveDate: daysAgo(8)
        }
    ]

    const quests = [
        {
            questId: 1, title: "Golden Hour Hunter", category: "Creative", city: "Matrah",
            checkpoint: "Mutrah Corniche, by the fish market entrance",
            description: "Capture the warm glow of sunset along one of Muscat's most iconic waterfronts.",
            requirement: "Upload one original golden-hour photo taken at the checkpoint.",
            points: 250, locLat: 23.6236, locLng: 58.5626, isActive: true, createdAt: daysAgo(40)
        },
        {
            questId: 2, title: "Hidden Trail", category: "Explore", city: "Muscat",
            checkpoint: "Riyam Park main gate",
            description: "Find the quiet hillside path behind Riyam Park and follow it to the lookout.",
            requirement: "Upload a photo of the view from the lookout point.",
            points: 450, locLat: 23.6164, locLng: 58.5776, isActive: true, createdAt: daysAgo(35)
        },
        {
            questId: 3, title: "5K City Dash", category: "Fitness", city: "Muscat",
            checkpoint: "Qurum Natural Park running track",
            description: "Run 5 kilometres around one of Muscat's greenest parks.",
            requirement: "Upload a screenshot of your run summary showing at least 5 km.",
            points: 600, locLat: 23.6105, locLng: 58.4786, isActive: true, createdAt: daysAgo(30)
        },
        {
            questId: 4, title: "Gate Keeper", category: "Creative", city: "Muscat",
            checkpoint: "Muscat Gate Museum",
            description: "Sketch or photograph the old city gate from your own angle.",
            requirement: "Upload one original photo or sketch of the gate.",
            points: 300, locLat: 23.6171, locLng: 58.5881, isActive: false, createdAt: daysAgo(60)
        },
        {
            questId: 5, title: "Palace Walk", category: "Explore", city: "Muscat",
            checkpoint: "Al Alam Palace front gate",
            description: "Walk the old town streets from the gate to Al Alam Palace.",
            requirement: "Upload a photo taken in front of the palace.",
            points: 350, locLat: 23.6146, locLng: 58.5953, isActive: false, createdAt: daysAgo(55)
        }
    ]

    const joins = [
        { userEmail: "rawan@example.com", questId: 3, joinedAt: daysAgo(4), isVerified: true, distance: 120, verifiedAt: daysAgo(3) },
        { userEmail: "ahmed@example.com", questId: 2, joinedAt: daysAgo(6), isVerified: true, distance: 85, verifiedAt: daysAgo(2) },
        { userEmail: "ahmed@example.com", questId: 1, joinedAt: daysAgo(9), isVerified: true, distance: 40, verifiedAt: daysAgo(8) },
        { userEmail: "maha@example.com", questId: 1, joinedAt: daysAgo(7), isVerified: true, distance: 210, verifiedAt: daysAgo(6) },
        { userEmail: "maha@example.com", questId: 3, joinedAt: daysAgo(5), isVerified: false, distance: 2300, verifiedAt: null },
        { userEmail: "salim@example.com", questId: 2, joinedAt: daysAgo(10), isVerified: true, distance: 150, verifiedAt: daysAgo(9) }
    ]

    const submissions = [
        { userEmail: "rawan@example.com", userName: "Rawan Said", questId: 3, questTitle: "5K City Dash", fileName: "run-summary.jpg", photo: samplePhoto, status: "pending", isApproved: false, pointsAwarded: 0, submittedAt: daysAgo(2) },
        { userEmail: "ahmed@example.com", userName: "Ahmed Nasser", questId: 2, questTitle: "Hidden Trail", fileName: "riyamm-trail.jpg", photo: samplePhoto, status: "pending", isApproved: false, pointsAwarded: 0, submittedAt: daysAgo(1) },
        { userEmail: "ahmed@example.com", userName: "Ahmed Nasser", questId: 1, questTitle: "Golden Hour Hunter", fileName: "corniche-sunset.jpg", photo: samplePhoto, status: "approved", isApproved: true, pointsAwarded: 250, submittedAt: daysAgo(8) },
        { userEmail: "maha@example.com", userName: "Maha Al Balushi", questId: 1, questTitle: "Golden Hour Hunter", fileName: "golden-hour.png", photo: samplePhoto, status: "approved", isApproved: true, pointsAwarded: 250, submittedAt: daysAgo(6) },
        { userEmail: "salim@example.com", userName: "Salim Al Hinai", questId: 2, questTitle: "Hidden Trail", fileName: "lookout.jpg", photo: samplePhoto, status: "rejected", isApproved: false, pointsAwarded: 0, submittedAt: daysAgo(9) }
    ]

    // Clear old data, then insert the new data
    await userModel.deleteMany({})
    await questModel.deleteMany({})
    await joinModel.deleteMany({})
    await submissionModel.deleteMany({})

    await userModel.insertMany(users)
    await questModel.insertMany(quests)
    await joinModel.insertMany(joins)
    await submissionModel.insertMany(submissions)

    console.log("Seed data inserted!")
}
catch (err) {
    console.log(err)
}

await mongoose.disconnect()
