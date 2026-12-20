import express from "express"
import cors from "cors"
import dotenv from "dotenv/config"
import mongoose from "mongoose"
import bcrypt from "bcrypt"
import userModel from "./models/user.js"
import questModel from "./models/quest.js"
import joinModel from "./models/join.js"
import submissionModel from "./models/submission.js"

const DareQuestApp = new express()

DareQuestApp.use(express.json({ limit: "10mb" })) // bigger limit so photos can be sent
DareQuestApp.use(cors())


DareQuestApp.listen(process.env.PORT, async () => {
    try {
        console.log(`Server running at port ${process.env.PORT}`)
        await mongoose.connect(process.env.DB_URI)
        console.log("Database connected !")
    } catch (err) {
        console.log(err)
    }
})


// =====================================================
// BUSINESS LOGIC (calculations done on the server)
// =====================================================

// Distance in metres between two GPS points (Haversine formula)
const getDistance = (lat1, lng1, lat2, lng2) => {
    const earthRadius = 6371000
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLng = (lng2 - lng1) * Math.PI / 180
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return Math.round(earthRadius * c)
}

// Age in years from the date of birth
const getAge = (dateOfBirth) => {
    const today = new Date()
    const dob = new Date(dateOfBirth)
    let age = today.getFullYear() - dob.getFullYear()
    if (today.getMonth() < dob.getMonth() || (today.getMonth() == dob.getMonth() && today.getDate() < dob.getDate())) {
        age = age - 1
    }
    return age
}

// Streak: +1 if the player was active yesterday, same if today, otherwise start again at 1
const getNewStreak = (oldStreak, lastActiveDate) => {
    if (!lastActiveDate) {
        return 1
    }
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const lastDay = new Date(lastActiveDate)
    lastDay.setHours(0, 0, 0, 0)
    const dayDiff = Math.round((today - lastDay) / (1000 * 60 * 60 * 24))

    if (dayDiff == 0) {
        return oldStreak
    } else if (dayDiff == 1) {
        return oldStreak + 1
    } else {
        return 1
    }
}

const emailRegEx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/


// =====================================================
// USERS
// =====================================================

// Register a new user
DareQuestApp.post("/addUser", async (req, res) => {
    try {
        // Server-side validation
        if (!req.body.fullName || req.body.fullName.trim().length < 3) {
            return res.status(400).send({ message: "Full name must be at least 3 characters !" })
        }
        if (!emailRegEx.test(req.body.email)) {
            return res.status(400).send({ message: "Please enter a valid email address !" })
        }
        if (!req.body.password || req.body.password.length < 8) {
            return res.status(400).send({ message: "Password must be at least 8 characters !" })
        }
        if (req.body.password != req.body.confirmPassword) {
            return res.status(400).send({ message: "Passwords do not match !" })
        }
        if (req.body.gender != "Male" && req.body.gender != "Female") {
            return res.status(400).send({ message: "Please select a gender !" })
        }
        if (!req.body.dateOfBirth || getAge(req.body.dateOfBirth) < 13) {
            return res.status(400).send({ message: "You must be at least 13 years old to join !" })
        }
        if (req.body.agreeTerms != true) {
            return res.status(400).send({ message: "You must agree to the terms !" })
        }

        const myResult = await userModel.findOne({ email: req.body.email.toLowerCase() })
        if (myResult) {
            return res.status(400).send({ message: "This email is already registered !" })
        }

        const encryptedPassword = await bcrypt.hash(req.body.password, 10)
        const newUser = {
            fullName: req.body.fullName.trim(),
            email: req.body.email.toLowerCase(),
            password: encryptedPassword,
            phone: req.body.phone,
            location: req.body.location,
            gender: req.body.gender,
            dateOfBirth: req.body.dateOfBirth,
            agreeTerms: true
        }
        await userModel.create(newUser)

        // Send the new user back (without the password) so they are signed in straight away
        const currentUser = await userModel.findOne({ email: newUser.email }).select("-password")
        res.send({ message: "Account Created !", currentUser: currentUser })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// Login
DareQuestApp.post("/userLogin", async (req, res) => {
    try {
        const myResult = await userModel.findOne({ email: req.body.email.toLowerCase() })
        if (myResult) {
            const chkPassword = await bcrypt.compare(req.body.password, myResult.password)
            if (chkPassword && myResult.isActive == false) {
                res.status(400).send({ message: "This account is inactive. Please contact the admin !" })
            } else if (chkPassword) {
                const currentUser = await userModel.findOne({ email: myResult.email }).select("-password")
                res.send({ message: "Login Success !", currentUser: currentUser })
            } else {
                res.status(400).send({ message: "Wrong email or password !" })
            }
        } else {
            res.status(400).send({ message: "Wrong email or password !" })
        }
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// Admin login (only users with isAdmin = true)
DareQuestApp.post("/adminLogin", async (req, res) => {
    try {
        const myResult = await userModel.findOne({ email: req.body.email.toLowerCase() })
        if (myResult && myResult.isAdmin == true) {
            const chkPassword = await bcrypt.compare(req.body.password, myResult.password)
            if (chkPassword) {
                const currentAdmin = await userModel.findOne({ email: myResult.email }).select("-password")
                res.send({ message: "Login Success !", currentAdmin: currentAdmin })
            } else {
                res.status(400).send({ message: "Wrong email or password !" })
            }
        } else {
            res.status(400).send({ message: "This is not an admin account !" })
        }
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// Forgot password - step 1: check the email has an account
DareQuestApp.get("/checkEmail/:email", async (req, res) => {
    try {
        const myResult = await userModel.findOne({ email: req.params.email.toLowerCase() })
        if (myResult) {
            res.send({ message: "Account Found !", email: myResult.email })
        } else {
            res.status(400).send({ message: "No account uses this email !" })
        }
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// Forgot password - step 2: save the new password
DareQuestApp.put("/resetPassword/:email", async (req, res) => {
    try {
        if (!req.body.newPassword || req.body.newPassword.length < 8) {
            return res.status(400).send({ message: "Password must be at least 8 characters !" })
        }
        if (req.body.newPassword != req.body.confirmPassword) {
            return res.status(400).send({ message: "Passwords do not match !" })
        }

        const encryptedPassword = await bcrypt.hash(req.body.newPassword, 10)
        const myResult = await userModel.findOneAndUpdate(
            {
                email: req.params.email.toLowerCase()
            },
            {
                password: encryptedPassword
            }
        )
        if (myResult) {
            res.send({ message: "Password changed! Taking you to sign in..." })
        } else {
            res.status(400).send({ message: "No account uses this email !" })
        }
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// Get one user (to refresh points on the dashboard)
DareQuestApp.get("/getUser/:id", async (req, res) => {
    try {
        const myResult = await userModel.findById(req.params.id).select("-password")
        res.send({ currentUser: myResult })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// Update profile
DareQuestApp.put("/updateUser/:id", async (req, res) => {
    try {
        if (!req.body.fullName || req.body.fullName.trim().length < 3) {
            return res.status(400).send({ message: "Full name must be at least 3 characters !" })
        }
        if (!emailRegEx.test(req.body.email)) {
            return res.status(400).send({ message: "Please enter a valid email address !" })
        }
        if (req.body.phone && !/^\+?[0-9 ]{8,15}$/.test(req.body.phone)) {
            return res.status(400).send({ message: "Phone number can only contain digits and spaces !" })
        }

        const oldUser = await userModel.findById(req.params.id)
        const newEmail = req.body.email.toLowerCase()

        // If the email changes, nobody else may already use it
        if (newEmail != oldUser.email) {
            const emailTaken = await userModel.findOne({ email: newEmail })
            if (emailTaken) {
                return res.status(400).send({ message: "This email is already used by another account !" })
            }
            // Keep the player's joins and submissions linked to the new email
            await joinModel.updateMany({ userEmail: oldUser.email }, { userEmail: newEmail })
            await submissionModel.updateMany({ userEmail: oldUser.email }, { userEmail: newEmail })
        }
        await submissionModel.updateMany({ userEmail: newEmail }, { userName: req.body.fullName.trim() })

        await userModel.findByIdAndUpdate(
            {
                _id: req.params.id
            },
            {
                fullName: req.body.fullName.trim(),
                email: newEmail,
                phone: req.body.phone,
                location: req.body.location
            }
        )
        const currentUser = await userModel.findById(req.params.id).select("-password")
        res.send({ message: "Profile Updated !", currentUser: currentUser })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// All players (admin)
DareQuestApp.get("/allUsers", async (req, res) => {
    try {
        const myResult = await userModel.find({ isAdmin: false }).select("-password").sort({ fullName: 1 })
        res.send({ allUsers: myResult })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// Make a player Active or Inactive (admin)
DareQuestApp.put("/updateUserStatus/:id", async (req, res) => {
    try {
        const admin = await userModel.findOne({ email: req.body.adminEmail })
        if (!admin || admin.isAdmin != true) {
            return res.status(400).send({ message: "Only admins can change account status !" })
        }

        const myResult = await userModel.findByIdAndUpdate(
            {
                _id: req.params.id
            },
            {
                isActive: req.body.isActive
            }
        )
        if (myResult) {
            res.send({ message: "Account status updated." })
        } else {
            res.status(400).send({ message: "User not found !" })
        }
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// =====================================================
// QUESTS
// =====================================================

// All active quests
DareQuestApp.get("/allQuests", async (req, res) => {
    try {
        const myResult = await questModel.find({ isActive: true }).sort({ questId: 1 })
        res.send({ allQuests: myResult })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// Server-side checks shared by add quest and edit quest
const checkQuest = (quest) => {
    if (!quest.title || quest.title.trim().length < 3) {
        return "Quest title must be at least 3 characters !"
    }
    if (quest.category != "Explore" && quest.category != "Fitness" && quest.category != "Creative") {
        return "Category must be Explore, Fitness or Creative !"
    }
    if (!quest.city || quest.city.trim() == "") {
        return "City cannot be empty !"
    }
    if (isNaN(quest.points) || Number(quest.points) < 50 || Number(quest.points) > 1000) {
        return "Points must be between 50 and 1000 !"
    }
    if (!quest.checkpoint || quest.checkpoint.trim() == "") {
        return "Checkpoint cannot be empty !"
    }
    if (isNaN(quest.locLat) || Number(quest.locLat) < -90 || Number(quest.locLat) > 90) {
        return "Latitude must be between -90 and 90 !"
    }
    if (isNaN(quest.locLng) || Number(quest.locLng) < -180 || Number(quest.locLng) > 180) {
        return "Longitude must be between -180 and 180 !"
    }
    if (!quest.requirement || quest.requirement.trim() == "") {
        return "Completion requirement cannot be empty !"
    }
    return null
}


// Add a new quest (admin)
DareQuestApp.post("/addQuest", async (req, res) => {
    try {
        const admin = await userModel.findOne({ email: req.body.adminEmail })
        if (!admin || admin.isAdmin != true) {
            return res.status(400).send({ message: "Only admins can create quests !" })
        }

        const error = checkQuest(req.body)
        if (error) {
            return res.status(400).send({ message: error })
        }

        // The new quest gets the next questId
        const lastQuest = await questModel.findOne().sort({ questId: -1 })
        let newId = 1
        if (lastQuest) {
            newId = lastQuest.questId + 1
        }

        await questModel.create(
            {
                questId: newId,
                title: req.body.title.trim(),
                category: req.body.category,
                city: req.body.city.trim(),
                checkpoint: req.body.checkpoint.trim(),
                description: req.body.description,
                requirement: req.body.requirement.trim(),
                points: req.body.points,
                locLat: req.body.locLat,
                locLng: req.body.locLng
            }
        )
        res.send({ message: "Quest created." })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// Edit a quest (admin)
DareQuestApp.put("/editQuest/:questId", async (req, res) => {
    try {
        const admin = await userModel.findOne({ email: req.body.adminEmail })
        if (!admin || admin.isAdmin != true) {
            return res.status(400).send({ message: "Only admins can edit quests !" })
        }

        const error = checkQuest(req.body)
        if (error) {
            return res.status(400).send({ message: error })
        }

        const myResult = await questModel.findOneAndUpdate(
            {
                questId: req.params.questId
            },
            {
                title: req.body.title.trim(),
                category: req.body.category,
                city: req.body.city.trim(),
                checkpoint: req.body.checkpoint.trim(),
                description: req.body.description,
                requirement: req.body.requirement.trim(),
                points: req.body.points,
                locLat: req.body.locLat,
                locLng: req.body.locLng
            }
        )
        if (myResult) {
            res.send({ message: "Quest changes saved." })
        } else {
            res.status(400).send({ message: "Quest not found !" })
        }
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// Delete a quest (admin)
DareQuestApp.delete("/deleteQuest/:questId/:adminEmail", async (req, res) => {
    try {
        const admin = await userModel.findOne({ email: req.params.adminEmail })
        if (!admin || admin.isAdmin != true) {
            return res.status(400).send({ message: "Only admins can delete quests !" })
        }

        const myResult = await questModel.findOneAndDelete({ questId: req.params.questId })
        if (myResult) {
            // Remove the joins for this quest too
            await joinModel.deleteMany({ questId: req.params.questId })
            res.send({ message: "Quest deleted." })
        } else {
            res.status(400).send({ message: "Quest not found !" })
        }
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// =====================================================
// JOINS (join a quest + verify location)
// =====================================================

// Quests a player joined
DareQuestApp.get("/getJoins/:email", async (req, res) => {
    try {
        const myResult = await joinModel.find({ userEmail: req.params.email })
        res.send({ userJoins: myResult })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// Join a quest
DareQuestApp.post("/joinQuest", async (req, res) => {
    try {
        const quest = await questModel.findOne({ questId: req.body.questId })
        if (!quest || quest.isActive != true) {
            return res.status(400).send({ message: "This quest is not available !" })
        }

        const myResult = await joinModel.findOne({ userEmail: req.body.email, questId: req.body.questId })
        if (myResult) {
            return res.status(400).send({ message: "You already joined this quest !" })
        }

        await joinModel.create(
            {
                userEmail: req.body.email,
                questId: req.body.questId
            }
        )
        res.send({ message: `You joined ${quest.title} !` })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// Verify the player's real location (Location-Based Service)
DareQuestApp.put("/verifyLocation", async (req, res) => {
    try {
        if (req.body.lat == null || req.body.lng == null) {
            return res.status(400).send({ message: "Could not read your location !" })
        }

        const myResult = await joinModel.findOne({ userEmail: req.body.email, questId: req.body.questId })
        if (!myResult) {
            return res.status(400).send({ message: "Join the quest before verifying !" })
        }

        const quest = await questModel.findOne({ questId: req.body.questId })

        // Business logic: the player must be within 500m of the checkpoint
        const distance = getDistance(req.body.lat, req.body.lng, quest.locLat, quest.locLng)

        if (distance > 500) {
            await joinModel.findByIdAndUpdate({ _id: myResult._id }, { distance: distance })
            return res.status(400).send({ message: `You are ${distance}m away. Get within 500m of the checkpoint.` })
        }

        await joinModel.findByIdAndUpdate(
            {
                _id: myResult._id
            },
            {
                isVerified: true,
                distance: distance,
                verifiedAt: new Date()
            }
        )
        res.send({ message: `Location verified! You are ${distance}m from the checkpoint.` })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// =====================================================
// SUBMISSIONS (proof + admin review)
// =====================================================

// All submissions, newest first, without the photos (admin table)
DareQuestApp.get("/allSubmissions", async (req, res) => {
    try {
        const myResult = await submissionModel.find().select("-photo").sort({ submittedAt: -1 })
        res.send({ allSubmissions: myResult })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// One submission with its photo, the player's join and the quest (admin "View submission")
DareQuestApp.get("/getSubmission/:id", async (req, res) => {
    try {
        const myResult = await submissionModel.findById(req.params.id)
        if (!myResult) {
            return res.status(400).send({ message: "Submission not found !" })
        }
        const join = await joinModel.findOne({ userEmail: myResult.userEmail, questId: myResult.questId })
        const quest = await questModel.findOne({ questId: myResult.questId })
        res.send({ submission: myResult, join: join, quest: quest })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// One player's submissions
DareQuestApp.get("/getSubmissions/:email", async (req, res) => {
    try {
        const myResult = await submissionModel.find({ userEmail: req.params.email }).select("-photo").sort({ submittedAt: -1 })
        res.send({ userSubmissions: myResult })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// Submit quest proof
DareQuestApp.post("/addSubmission", async (req, res) => {
    try {
        // Only image files are allowed
        if (!/\.(jpg|jpeg|png)$/i.test(req.body.fileName)) {
            return res.status(400).send({ message: "Proof must be a JPG or PNG file !" })
        }
        if (!req.body.photo || !req.body.photo.startsWith("data:image/")) {
            return res.status(400).send({ message: "Please choose a photo to upload !" })
        }

        // Business logic: the location must be verified first
        const join = await joinModel.findOne({ userEmail: req.body.email, questId: req.body.questId })
        if (!join || join.isVerified != true) {
            return res.status(400).send({ message: "Verify your location before submitting proof !" })
        }

        // A player cannot submit twice for the same quest (unless it was rejected)
        const myResult = await submissionModel.findOne(
            {
                userEmail: req.body.email,
                questId: req.body.questId,
                status: { $in: ["pending", "approved"] }
            }
        )
        if (myResult) {
            return res.status(400).send({ message: "You already submitted proof for this quest !" })
        }

        const user = await userModel.findOne({ email: req.body.email })
        const quest = await questModel.findOne({ questId: req.body.questId })

        await submissionModel.create(
            {
                userEmail: req.body.email,
                userName: user.fullName,
                questId: req.body.questId,
                questTitle: quest.title,
                fileName: req.body.fileName,
                photo: req.body.photo
            }
        )
        res.send({ message: "Proof submitted! Waiting for admin review." })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// Approve a submission (admin) - the player gets the quest points
DareQuestApp.put("/approveSubmission/:id", async (req, res) => {
    try {
        const admin = await userModel.findOne({ email: req.body.adminEmail })
        if (!admin || admin.isAdmin != true) {
            return res.status(400).send({ message: "Only admins can review proof !" })
        }

        const myResult = await submissionModel.findById(req.params.id)
        if (!myResult || myResult.status != "pending") {
            return res.status(400).send({ message: "This submission was already reviewed !" })
        }

        const quest = await questModel.findOne({ questId: myResult.questId })
        let points = 0
        if (quest) {
            points = quest.points
        }

        await submissionModel.findByIdAndUpdate(
            {
                _id: req.params.id
            },
            {
                status: "approved",
                isApproved: true,
                pointsAwarded: points
            }
        )

        // Business logic: new points, level (every 100 points), quests completed and streak
        const user = await userModel.findOne({ email: myResult.userEmail })
        if (user) {
            const newPoints = user.totalPoints + points
            await userModel.findByIdAndUpdate(
                {
                    _id: user._id
                },
                {
                    totalPoints: newPoints,
                    level: Math.floor(newPoints / 100),
                    questsCompleted: user.questsCompleted + 1,
                    streak: getNewStreak(user.streak, user.lastActiveDate),
                    lastActiveDate: new Date()
                }
            )
        }
        res.send({ message: `Approved! ${myResult.userName} earned ${points} points.` })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// Reject a submission (admin)
DareQuestApp.put("/rejectSubmission/:id", async (req, res) => {
    try {
        const admin = await userModel.findOne({ email: req.body.adminEmail })
        if (!admin || admin.isAdmin != true) {
            return res.status(400).send({ message: "Only admins can review proof !" })
        }

        const myResult = await submissionModel.findById(req.params.id)
        if (!myResult || myResult.status != "pending") {
            return res.status(400).send({ message: "This submission was already reviewed !" })
        }

        await submissionModel.findByIdAndUpdate(
            {
                _id: req.params.id
            },
            {
                status: "rejected",
                isApproved: false,
                pointsAwarded: 0
            }
        )
        res.send({ message: "Submission Rejected !" })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})


// =====================================================
// REPORTS & STATISTICS (admin)
// =====================================================

DareQuestApp.get("/stats", async (req, res) => {
    try {
        const totalUsers = await userModel.countDocuments({ isAdmin: false })
        const quests = await questModel.countDocuments({ isActive: true })
        const pending = await submissionModel.countDocuments({ status: "pending" })
        const approved = await submissionModel.countDocuments({ status: "approved" })
        const rejected = await submissionModel.countDocuments({ status: "rejected" })

        res.send(
            {
                stats: {
                    totalUsers: totalUsers,
                    quests: quests,
                    pending: pending,
                    completed: approved, // every approved submission is a completed quest
                    approved: approved,
                    rejected: rejected
                }
            }
        )
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server Error !" })
    }
})
