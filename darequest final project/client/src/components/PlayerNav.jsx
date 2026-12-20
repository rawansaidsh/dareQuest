import React from "react"
import { Link, NavLink } from "react-router-dom"
import { useSelector } from "react-redux"
import Header from "./Header"

// Navigation bar for signed in players
export default function PlayerNav() {
    const currentUser = useSelector((state) => state.user.currentUser)

    // "Rawan Said" -> "RS"
    const nameParts = currentUser.fullName.split(" ")
    const initials = (nameParts[0][0] + (nameParts.length > 1 ? nameParts[1][0] : "")).toUpperCase()

    return (
        <>
            <Header>
                <nav className="dq-nav">
                    <NavLink to="/quests">Quests</NavLink>
                    <NavLink to="/progress">Progress</NavLink>
                </nav>
                <Link to="/profile" className="dq-user-chip">
                    <span className="dq-avatar dq-avatar-sm">{initials}</span>
                    {currentUser.fullName}
                </Link>
            </Header>
        </>
    )
}
