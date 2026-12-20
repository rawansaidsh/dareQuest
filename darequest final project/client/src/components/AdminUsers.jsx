import React, { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Alert } from "reactstrap"
import { getUsersThunk, updateUserStatusThunk, clearAdminMessage } from "../features/adminSlice.jsx"
import AdminNav from "./AdminNav"

export default function AdminUsers() {
    const dispatch = useDispatch()
    const { currentAdmin, users, isError, message } = useSelector((state) => state.admin)

    useEffect(() => {
        dispatch(clearAdminMessage())
        dispatch(getUsersThunk())
    }, [dispatch])

    // Click the status to switch a player between Active and Inactive
    // (inactive players cannot sign in)
    const handleStatus = async (user) => {
        await dispatch(updateUserStatusThunk({
            userId: user._id,
            statusData: { isActive: !user.isActive, adminEmail: currentAdmin.email }
        }))
        await dispatch(getUsersThunk())
    }

    return (
        <>
            <AdminNav />

            <main className="dq-admin-page">
                <h1 className="dq-page-title dq-title-xl">Manage users</h1>
                <p className="dq-muted mb-4">View registered players and their account status.</p>

                {
                    (isError) &&
                    <Alert color="danger" className="dq-alert dq-alert-error">{message}</Alert>
                }

                <div className="dq-card dq-table-card">
                    <table className="dq-table">
                        <thead>
                            <tr>
                                <th>Player</th>
                                <th>Email address</th>
                                <th>Location</th>
                                <th>Points</th>
                                <th>Account status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                users.map((user) => {
                                    return (
                                        <tr key={user._id}>
                                            <td><strong>{user.fullName}</strong></td>
                                            <td className="dq-table-muted">{user.email}</td>
                                            <td className="dq-table-muted">{user.location}</td>
                                            <td className="dq-table-muted">{user.totalPoints} pts · {user.questsCompleted} done</td>
                                            <td>
                                                <button
                                                    className={user.isActive ? "dq-status dq-status-active" : "dq-status dq-status-inactive"}
                                                    onClick={() => handleStatus(user)}
                                                    title="Click to change the account status"
                                                    data-testid="statusBtn"
                                                >
                                                    {user.isActive ? "Active" : "Inactive"}
                                                </button>
                                            </td>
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
