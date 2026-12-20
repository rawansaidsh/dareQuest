import React, { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Link, Navigate } from "react-router-dom"
import { Alert, Spinner } from "reactstrap"
import { LuArrowLeft, LuMapPin } from "react-icons/lu"
import { getSubmissionThunk, approveThunk, rejectThunk, clearAdminMessage } from "../features/adminSlice.jsx"
import AdminNav from "./AdminNav"

export default function AdminViewSubmission() {
    const dispatch = useDispatch()
    const { currentAdmin, selectedSubmissionId, submissionDetails, isLoading, isError, message } = useSelector((state) => state.admin)

    useEffect(() => {
        dispatch(clearAdminMessage())
        if (selectedSubmissionId) {
            dispatch(getSubmissionThunk(selectedSubmissionId))
        }
    }, [dispatch, selectedSubmissionId])

    // Approve or reject, then load the submission again to show the new status
    const handleApprove = async () => {
        await dispatch(approveThunk({ submissionId: selectedSubmissionId, adminEmail: currentAdmin.email }))
        await dispatch(getSubmissionThunk(selectedSubmissionId))
    }

    const handleReject = async () => {
        await dispatch(rejectThunk({ submissionId: selectedSubmissionId, adminEmail: currentAdmin.email }))
        await dispatch(getSubmissionThunk(selectedSubmissionId))
    }

    // Opened without clicking "View" in the table
    if (!selectedSubmissionId) {
        return <Navigate to="/admin/submissions" replace />
    }

    const submission = submissionDetails?.submission
    const join = submissionDetails?.join
    const quest = submissionDetails?.quest

    return (
        <>
            <AdminNav />

            <main className="dq-admin-page">
                <div className="d-flex justify-content-between align-items-start">
                    <div>
                        <h1 className="dq-page-title dq-title-xl">View submission</h1>
                        <p className="dq-muted mb-4">Review the proof and checkpoint before making a decision.</p>
                    </div>
                    <Link to="/admin/submissions" className="dq-btn dq-btn-outline dq-btn-xs mt-2"><LuArrowLeft size={14} /> Back to submissions</Link>
                </div>

                {
                    (message) &&
                    <Alert color={isError ? "danger" : "success"} className={isError ? "dq-alert dq-alert-error" : "dq-alert dq-alert-success"}>{message}</Alert>
                }

                {
                    (!submission) ?
                        <div className="text-center p-5"><Spinner color="primary" /></div>
                        :
                        <>
                            <div className="dq-view-grid">
                                {/* Uploaded proof */}
                                <div className="dq-card dq-proof-card">
                                    <h3>Uploaded proof</h3>
                                    {
                                        (submission.photo) ?
                                            <img src={submission.photo} alt="Uploaded proof" className="dq-proof-img" />
                                            :
                                            <div className="dq-proof-empty">No photo was saved for this submission.</div>
                                    }
                                    <small>{submission.fileName} · Uploaded proof</small>
                                </div>

                                {/* Submission details */}
                                <div className="dq-card dq-details-card">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h3>Submission details</h3>
                                        <span className={"dq-status dq-status-" + submission.status}>{submission.status[0].toUpperCase() + submission.status.slice(1)}</span>
                                    </div>

                                    <small>Quest</small>
                                    <strong>{submission.questTitle}</strong>

                                    <small>Player</small>
                                    <strong>{submission.userName} · {submission.userEmail}</strong>

                                    <small>Submitted</small>
                                    <strong>
                                        {new Date(submission.submittedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                                        , {new Date(submission.submittedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                                    </strong>

                                    <hr />
                                    {
                                        (join && join.isVerified) ?
                                            <>
                                                <p className="dq-verified"><LuMapPin size={14} /> Location verified</p>
                                                <p className="dq-verified-text">{quest ? quest.checkpoint : "Checkpoint"} · within the 500 m checkpoint radius ({join.distance} m away).</p>
                                            </>
                                            :
                                            <>
                                                <p className="dq-not-verified"><LuMapPin size={14} /> Location not verified</p>
                                                <p className="dq-verified-text">The player did not verify their location.</p>
                                            </>
                                    }
                                </div>
                            </div>

                            {/* Approve / reject only while the submission is pending */}
                            <div className="dq-view-actions">
                                {
                                    (submission.status == "pending") ?
                                        <>
                                            <button className="dq-btn dq-btn-light-red dq-btn-sm" onClick={handleReject} disabled={isLoading}>Reject</button>
                                            <button className="dq-btn dq-btn-primary dq-btn-sm" onClick={handleApprove} disabled={isLoading}>Approve</button>
                                        </>
                                        :
                                        <span className="dq-review-done">Review complete</span>
                                }
                            </div>
                        </>
                }
            </main>
        </>
    )
}
