import React, { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Spinner } from "reactstrap"
import { LuTrophy, LuCheck, LuFlame, LuSearch, LuMapPin } from "react-icons/lu"
import { getQuestsThunk } from "../features/questSlice.jsx"
import { getUserThunk } from "../features/userSlice.jsx"
import { getJoinsThunk, getSubmissionsThunk, joinQuestThunk } from "../features/progressSlice.jsx"
import PlayerNav from "./PlayerNav"
import Footer from "./Footer"
import QuestDetails from "./QuestDetails"
import CategoryIcon from "./CategoryIcon"

export default function Quests() {
    const dispatch = useDispatch()
    const currentUser = useSelector((state) => state.user.currentUser)
    const allQuests = useSelector((state) => state.quest.quests)
    const isLoading = useSelector((state) => state.quest.isLoading)
    const myJoins = useSelector((state) => state.progress.joins)
    const mySubmissions = useSelector((state) => state.progress.submissions)

    const [search, setSearch] = useState("")
    const [category, setCategory] = useState("All")

    // Quest details pop-up
    const [detailsModal, setDetailsModal] = useState(false)
    const [selectedQuest, setSelectedQuest] = useState(null)

    useEffect(() => {
        dispatch(getQuestsThunk())
        dispatch(getUserThunk(currentUser._id))
        dispatch(getJoinsThunk(currentUser.email))
        dispatch(getSubmissionsThunk(currentUser.email))
    }, [dispatch])

    const openDetails = (quest) => {
        setSelectedQuest(quest)
        setDetailsModal(true)
    }

    const handleJoin = async (questId) => {
        await dispatch(joinQuestThunk({ email: currentUser.email, questId: questId }))
        await dispatch(getJoinsThunk(currentUser.email))
    }

    // Search by title or checkpoint, then filter by category
    const filteredQuests = allQuests.filter((quest) => {
        const text = (quest.title + " " + quest.checkpoint).toLowerCase()
        const matchSearch = text.includes(search.toLowerCase())
        const matchCategory = (category == "All") || (quest.category == category)
        return matchSearch && matchCategory
    })

    return (
        <>
            <PlayerNav />

            <main className="dq-page">
                <p className="dq-eyebrow">MATRAH · MUSCAT</p>
                <h1 className="dq-page-title dq-title-xl">Find your next quest</h1>
                <p className="dq-muted dq-text-lg">Choose a challenge and track your progress.</p>

                <div className="dq-grid-3 mt-4">
                    <div className="dq-stat">
                        <LuTrophy size={30} className="dq-stat-icon" />
                        <div><strong>{currentUser.totalPoints.toLocaleString()}</strong><span>Total points</span></div>
                    </div>
                    <div className="dq-stat">
                        <LuCheck size={30} className="dq-stat-icon" />
                        <div><strong>{currentUser.questsCompleted}</strong><span>Quests completed</span></div>
                    </div>
                    <div className="dq-stat">
                        <LuFlame size={30} className="dq-stat-icon" />
                        <div><strong>{currentUser.streak} days</strong><span>Current streak</span></div>
                    </div>
                </div>

                <div className="dq-section-head mt-5">
                    <div>
                        <h2 className="dq-section-title dq-title-md">Available quests</h2>
                        <p className="dq-muted">Search, view details, join, and submit proof.</p>
                    </div>
                    <div className="dq-search">
                        <LuSearch size={20} className="dq-input-icon" />
                        <input
                            data-testid="searchBox"
                            type="text"
                            className="dq-input"
                            placeholder="Search quests"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <div className="dq-filters">
                    <button className={(category == "All") ? "dq-chip active" : "dq-chip"} onClick={() => setCategory("All")}>All</button>
                    <button className={(category == "Explore") ? "dq-chip active" : "dq-chip"} onClick={() => setCategory("Explore")}>Explore</button>
                    <button className={(category == "Fitness") ? "dq-chip active" : "dq-chip"} onClick={() => setCategory("Fitness")}>Fitness</button>
                    <button className={(category == "Creative") ? "dq-chip active" : "dq-chip"} onClick={() => setCategory("Creative")}>Creative</button>
                </div>

                {
                    (isLoading && allQuests.length == 0) &&
                    <div className="text-center p-5"><Spinner color="primary" /></div>
                }

                {
                    (!isLoading && filteredQuests.length == 0) &&
                    <p className="dq-muted mt-4">No quests match your search.</p>
                }

                <div className="dq-grid-3">
                    {
                        filteredQuests.map((quest) => {
                            // Has the player joined / completed this quest?
                            const joined = myJoins.find((join) => join.questId == quest.questId)
                            const completed = mySubmissions.find((sub) => sub.questId == quest.questId && sub.status == "approved")

                            return (
                                <div className="dq-quest-card" key={quest.questId} data-testid="questCard">
                                    <span className="dq-icon-box"><CategoryIcon category={quest.category} size={26} /></span>
                                    <p className="dq-cat">{quest.category.toUpperCase()}</p>
                                    <h3>{quest.title}</h3>
                                    <p className="dq-quest-place"><LuMapPin size={18} /> <span>{quest.checkpoint}</span></p>

                                    <div className="dq-quest-footer">
                                        <span className="dq-points">+{quest.points} pts</span>
                                        <button className="dq-btn dq-btn-grey" onClick={() => openDetails(quest)}>View details</button>
                                        {
                                            (completed) ?
                                                <span className="dq-btn dq-btn-done">Completed</span>
                                                :
                                                (joined) ?
                                                    <span className="dq-btn dq-btn-joined">Joined</span>
                                                    :
                                                    <button className="dq-btn dq-btn-soft" onClick={() => handleJoin(quest.questId)}>Join quest</button>
                                        }
                                    </div>
                                </div>
                            )
                        })
                    }
                </div>
            </main>

            <QuestDetails
                isOpen={detailsModal}
                toggle={() => setDetailsModal(false)}
                quest={selectedQuest}
            />

            <Footer />
        </>
    )
}
