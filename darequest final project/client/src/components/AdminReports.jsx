import React, { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { getStatsThunk } from "../features/adminSlice.jsx"
import AdminNav from "./AdminNav"
import AdminStats from "./AdminStats"

export default function AdminReports() {
    const dispatch = useDispatch()
    const stats = useSelector((state) => state.admin.stats)

    // Numbers come straight from the database every time the page opens
    useEffect(() => {
        dispatch(getStatsThunk())
    }, [dispatch])

    return (
        <>
            <AdminNav />

            <main className="dq-admin-page">
                <h1 className="dq-page-title dq-title-xl">Reports & statistics</h1>
                <p className="dq-muted mb-4">Track users, quests, completions, and submission decisions.</p>

                <AdminStats />

                <div className="dq-card dq-report-card mt-3">
                    <h3>Submissions by status</h3>
                    <p className="dq-muted">A count of submissions in each review state.</p>
                    <div className="dq-grid-3">
                        <div className="dq-report-tile">
                            <span className="dq-status dq-status-pending">Pending</span>
                            <strong>{stats.pending}</strong>
                        </div>
                        <div className="dq-report-tile">
                            <span className="dq-status dq-status-approved">Approved</span>
                            <strong>{stats.approved}</strong>
                        </div>
                        <div className="dq-report-tile">
                            <span className="dq-status dq-status-rejected">Rejected</span>
                            <strong>{stats.rejected}</strong>
                        </div>
                    </div>
                </div>
            </main>
        </>
    )
}
