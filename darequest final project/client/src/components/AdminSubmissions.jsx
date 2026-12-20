import React, { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { getAllSubmissionsThunk, selectSubmission } from "../features/adminSlice.jsx"
import AdminNav from "./AdminNav"

export default function AdminSubmissions() {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const submissions = useSelector((state) => state.admin.submissions)

    useEffect(() => {
        dispatch(getAllSubmissionsThunk())
    }, [dispatch])

    const handleView = (submissionId) => {
        dispatch(selectSubmission(submissionId))
        navigate("/admin/view-submission")
    }

    return (
        <>
            <AdminNav />

            <main className="dq-admin-page">
                <h1 className="dq-page-title dq-title-xl">Manage submissions</h1>
                <p className="dq-muted mb-4">Review player submissions and track their status.</p>

                <div className="dq-card dq-table-card">
                    <table className="dq-table">
                        <thead>
                            <tr>
                                <th>Player</th>
                                <th>Quest</th>
                                <th>Submitted</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                (submissions.length == 0) ?
                                    <tr>
                                        <td colSpan="5" className="text-center dq-muted">No submissions yet.</td>
                                    </tr>
                                    :
                                    submissions.map((sub) => {
                                        return (
                                            <tr key={sub._id} data-testid="submissionRow">
                                                <td><strong>{sub.userName}</strong></td>
                                                <td>{sub.questTitle}</td>
                                                <td className="dq-table-muted">
                                                    {new Date(sub.submittedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                                                </td>
                                                <td><span className={"dq-status dq-status-" + sub.status}>{sub.status[0].toUpperCase() + sub.status.slice(1)}</span></td>
                                                <td><button className="dq-btn dq-btn-soft dq-btn-xs" onClick={() => handleView(sub._id)}>View</button></td>
                                            </tr>
                                        )
                                    })
                            }
                        </tbody>
                    </table>
                </div>
            </main>
        </>
    )
}
