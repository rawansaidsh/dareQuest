import React from "react"
import { useDispatch, useSelector } from "react-redux"
import { Link } from "react-router-dom"
import { LuArrowLeft, LuAward, LuCheck, LuTrophy, LuLogOut } from "react-icons/lu"
import { logout } from "../features/userSlice.jsx"
import Header from "./Header"

export default function Profile() {
    const dispatch = useDispatch()
    const currentUser = useSelector((state) => state.user.currentUser)

    // "Rawan Said" -> "RS"
    const nameParts = currentUser.fullName.split(" ")
    const initials = (nameParts[0][0] + (nameParts.length > 1 ? nameParts[1][0] : "")).toUpperCase()

    // Rank name for the level
    let rank = "Legend"
    if (currentUser.level < 5) {
        rank = "Rookie"
    } else if (currentUser.level < 10) {
        rank = "Explorer"
    } else if (currentUser.level < 20) {
        rank = "Pathfinder"
    }

    // Clear the signed in user - App.jsx then sends them to the home page
    const handleLogout = () => {
        dispatch(logout())
    }

    return (
        <>
            <Header>
                <Link to="/quests" className="dq-btn dq-btn-outline"><LuArrowLeft size={20} /> Back to dashboard</Link>
            </Header>

            <main className="dq-page">
                <div className="dq-card dq-profile-head">
                    <span className="dq-avatar dq-avatar-lg">{initials}</span>
                    <div className="flex-grow-1">
                        <h1>{currentUser.fullName}</h1>
                        <p className="dq-muted">{currentUser.email} · {currentUser.location}</p>
                    </div>
                    <Link to="/edit-profile" className="dq-btn dq-btn-primary dq-btn-lg">Edit profile</Link>
                </div>

                <div className="dq-grid-3 mt-4">
                    <div className="dq-stat dq-stat-sm">
                        <LuAward size={26} className="dq-stat-icon" />
                        <div><strong>Level {currentUser.level}</strong><span>{rank}</span></div>
                    </div>
                    <div className="dq-stat dq-stat-sm">
                        <LuCheck size={26} className="dq-stat-icon" />
                        <div><strong>{currentUser.questsCompleted}</strong><span>Quests completed</span></div>
                    </div>
                    <div className="dq-stat dq-stat-sm">
                        <LuTrophy size={26} className="dq-stat-icon" />
                        <div><strong>{currentUser.totalPoints.toLocaleString()}</strong><span>Total points</span></div>
                    </div>
                </div>

                <div className="dq-card mt-4 dq-details">
                    <h2 className="dq-section-title dq-title-sm">Profile details</h2>
                    <div className="dq-detail-row"><span>Email</span><strong>{currentUser.email}</strong></div>
                    <div className="dq-detail-row"><span>Phone</span><strong>{currentUser.phone}</strong></div>
                    <div className="dq-detail-row"><span>Location</span><strong>{currentUser.location}</strong></div>
                    <button className="dq-btn dq-btn-danger mt-4" onClick={handleLogout}>
                        <LuLogOut size={20} /> Sign out
                    </button>
                </div>
            </main>
        </>
    )
}
