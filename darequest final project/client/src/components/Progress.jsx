import React, { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { LuAward, LuTrophy, LuFlame } from "react-icons/lu"
import { getQuestsThunk } from "../features/questSlice.jsx"
import { getUserThunk } from "../features/userSlice.jsx"
import { getJoinsThunk, getSubmissionsThunk } from "../features/progressSlice.jsx"
import PlayerNav from "./PlayerNav"
import Footer from "./Footer"
import CategoryIcon from "./CategoryIcon"

export default function Progress() {
    const dispatch = useDispatch()
    const currentUser = useSelector((state) => state.user.currentUser)
    const allQuests = useSelector((state) => state.quest.quests)
    const myJoins = useSelector((state) => state.progress.joins)
    const mySubmissions = useSelector((state) => state.progress.submissions)

    useEffect(() => {
        dispatch(getQuestsThunk())
        dispatch(getUserThunk(currentUser._id))
        dispatch(getJoinsThunk(currentUser.email))
        dispatch(getSubmissionsThunk(currentUser.email))
    }, [dispatch])

    // Rank name for the level
    let rank = "Legend"
    if (currentUser.level < 5) {
        rank = "Rookie"
    } else if (currentUser.level < 10) {
        rank = "Explorer"
    } else if (currentUser.level < 20) {
        rank = "Pathfinder"
    }

    // Points towards the next level (every 100 points)
    const levelProgress = currentUser.totalPoints % 100

    return (
        <>
            <PlayerNav />

            <main className="dq-page">
                <p className="dq-eyebrow">YOUR JOURNEY</p>
                <h1 className="dq-page-title dq-title-xl">Your progress</h1>
                <p className="dq-muted dq-text-lg">Track the quests you joined and the points you earned.</p>

                <div className="dq-grid-3 mt-4">
                    <div className="dq-stat">
                        <LuAward size={30} className="dq-stat-icon" />
                        <div><strong>Level {currentUser.level}</strong><span>{rank}</span></div>
                    </div>
                    <div className="dq-stat">
                        <LuTrophy size={30} className="dq-stat-icon" />
                        <div><strong>{currentUser.totalPoints.toLocaleString()}</strong><span>Total points</span></div>
                    </div>
                    <div className="dq-stat">
                        <LuFlame size={30} className="dq-stat-icon" />
                        <div><strong>{currentUser.streak} days</strong><span>Current streak</span></div>
                    </div>
                </div>

                <div className="dq-card mt-4 p-4">
                    <div className="d-flex justify-content-between mb-2">
                        <strong>Next level</strong>
                        <span className="dq-muted">{levelProgress} / 100 pts</span>
                    </div>
                    <div className="dq-bar"><div style={{ width: levelProgress + "%" }}></div></div>
                </div>

                <div className="dq-card mt-4 p-4">
                    <h2 className="dq-section-title dq-title-sm">Joined quests</h2>
                    {
                        (myJoins.length == 0) ?
                            <p className="dq-muted mt-3">You have not joined any quests yet.</p>
                            :
                            myJoins.map((join) => {
                                const quest = allQuests.find((q) => q.questId == join.questId)
                                const submission = mySubmissions.find((sub) => sub.questId == join.questId)
                                if (!quest) {
                                    return null
                                }

                                // Status text for this quest
                                let statusText = "Joined"
                                let statusCss = "dq-badge-grey"
                                if (submission && submission.status == "approved") {
                                    statusText = "Completed"
                                    statusCss = "dq-badge-green"
                                } else if (submission && submission.status == "pending") {
                                    statusText = "Waiting for review"
                                    statusCss = "dq-badge-purple"
                                } else if (submission && submission.status == "rejected") {
                                    statusText = "Proof rejected"
                                    statusCss = "dq-badge-red"
                                } else if (join.isVerified) {
                                    statusText = "Location verified"
                                    statusCss = "dq-badge-purple"
                                }

                                return (
                                    <div className="dq-row" key={join._id}>
                                        <span className="dq-icon-box dq-icon-box-sm"><CategoryIcon category={quest.category} size={20} /></span>
                                        <div className="flex-grow-1">
                                            <strong>{quest.title}</strong>
                                            <small>Joined {new Date(join.joinedAt).toDateString()} · +{quest.points} pts</small>
                                        </div>
                                        <span className={"dq-badge " + statusCss}>{statusText}</span>
                                    </div>
                                )
                            })
                    }
                </div>
            </main>

            <Footer />
        </>
    )
}
