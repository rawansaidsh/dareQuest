import React from "react"
import { useSelector } from "react-redux"
import { LuUsers, LuMapPin, LuCheck, LuTrophy } from "react-icons/lu"

// The 4 number cards on the Dashboard and Reports pages
export default function AdminStats() {
    const stats = useSelector((state) => state.admin.stats)

    return (
        <>
            <div className="dq-grid-4">
                <div className="dq-admin-stat">
                    <div className="d-flex justify-content-between"><span>Total users</span><LuUsers size={14} /></div>
                    <strong data-testid="statUsers">{stats.totalUsers}</strong>
                </div>
                <div className="dq-admin-stat">
                    <div className="d-flex justify-content-between"><span>Quests</span><LuMapPin size={14} /></div>
                    <strong data-testid="statQuests">{stats.quests}</strong>
                </div>
                <div className="dq-admin-stat">
                    <div className="d-flex justify-content-between"><span>Pending submissions</span><LuCheck size={20} /></div>
                    <strong data-testid="statPending">{stats.pending}</strong>
                </div>
                <div className="dq-admin-stat">
                    <div className="d-flex justify-content-between"><span>Completed quests</span><LuTrophy size={14} /></div>
                    <strong data-testid="statCompleted">{stats.completed}</strong>
                </div>
            </div>
        </>
    )
}
