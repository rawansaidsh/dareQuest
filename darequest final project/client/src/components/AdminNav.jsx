import React from "react"
import { NavLink } from "react-router-dom"
import { useDispatch } from "react-redux"
import { adminLogout } from "../features/adminSlice.jsx"
import { clearQuestMessage } from "../features/questSlice.jsx"
import Logo from "./Logo"

// Top bar for every admin page
export default function AdminNav() {
    const dispatch = useDispatch()

    // Remove old "Quest created." messages when moving to another page
    const handleNav = () => {
        dispatch(clearQuestMessage())
    }

    // Clear the signed in admin - App.jsx then sends them to the admin sign in page
    const handleSignOut = () => {
        dispatch(adminLogout())
    }

    return (
        <>
            <header className="dq-header">
                <div className="dq-header-inner">
                    <div className="d-flex align-items-center gap-2">
                        <Logo />
                        <span className="dq-admin-pill">Admin</span>
                    </div>
                    <nav className="dq-admin-nav">
                        <NavLink to="/admin" end onClick={handleNav}>Dashboard</NavLink>
                        <NavLink to="/admin/quests" onClick={handleNav}>Quests</NavLink>
                        <NavLink to="/admin/submissions" onClick={handleNav}>Submissions</NavLink>
                        <NavLink to="/admin/users" onClick={handleNav}>Users</NavLink>
                        <NavLink to="/admin/reports" onClick={handleNav}>Reports</NavLink>
                    </nav>
                    <button className="dq-btn dq-btn-outline dq-btn-sm" onClick={handleSignOut}>Sign out</button>
                </div>
            </header>
        </>
    )
}
