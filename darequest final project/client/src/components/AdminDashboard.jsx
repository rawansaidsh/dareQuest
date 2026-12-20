import React, { useEffect } from "react"
import { useDispatch } from "react-redux"
import { Link } from "react-router-dom"
import { getStatsThunk } from "../features/adminSlice.jsx"
import AdminNav from "./AdminNav"
import AdminStats from "./AdminStats"

export default function AdminDashboard() {
    const dispatch = useDispatch()

    // Get fresh numbers every time the page opens
    useEffect(() => {
        dispatch(getStatsThunk())
    }, [dispatch])

    return (
        <>
            <AdminNav />

            <main className="dq-admin-page">
                <h1 className="dq-page-title dq-title-xl">Admin dashboard</h1>
                <p className="dq-muted mb-4">An overview of your DareQuest community and activity.</p>

                <AdminStats />

                <div className="dq-card dq-admin-links mt-3">
                    <div className="dq-admin-link-row">
                        <div>
                            <strong>Manage quests</strong>
                            <small>Create and update challenges around Muscat.</small>
                        </div>
                        <Link to="/admin/quests" className="dq-btn dq-btn-soft dq-btn-sm">Open quests</Link>
                    </div>
                    <div className="dq-admin-link-row">
                        <div>
                            <strong>Review submissions</strong>
                            <small>Check player proof and verify completed quests.</small>
                        </div>
                        <Link to="/admin/submissions" className="dq-btn dq-btn-soft dq-btn-sm">Open submissions</Link>
                    </div>
                    <div className="dq-admin-link-row">
                        <div>
                            <strong>Manage users</strong>
                            <small>View registered players and account statuses.</small>
                        </div>
                        <Link to="/admin/users" className="dq-btn dq-btn-soft dq-btn-sm">Open users</Link>
                    </div>
                </div>
            </main>
        </>
    )
}
