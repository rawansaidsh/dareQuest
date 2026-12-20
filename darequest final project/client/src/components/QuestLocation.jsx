import React from "react"
import { useSelector } from "react-redux"
import { Link, Navigate } from "react-router-dom"
import { LuArrowLeft, LuMapPin, LuNavigation, LuShieldCheck } from "react-icons/lu"
import Header from "./Header"
import CategoryIcon from "./CategoryIcon"

export default function QuestLocation() {
    // The quest chosen with "View map" in the quest details pop-up
    const quest = useSelector((state) => state.quest.selectedQuest)

    if (!quest) {
        return <Navigate to="/quests" replace />
    }

    return (
        <>
            <Header>
                <Link to="/quests" className="dq-btn dq-btn-outline"><LuArrowLeft size={20} /> Back to quests</Link>
            </Header>

            <main className="dq-page dq-page-wide">
                <div className="dq-section-head">
                    <div>
                        <p className="dq-eyebrow">QUEST LOCATION</p>
                        <h1 className="dq-page-title dq-title-xl">{quest.title}</h1>
                        <p className="dq-muted"><LuMapPin size={18} /> {quest.checkpoint}, {quest.city.toUpperCase()}</p>
                    </div>
                    {/* Opens Google Maps directions to the checkpoint */}
                    <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${quest.locLat},${quest.locLng}`}
                        target="_blank"
                        rel="noreferrer"
                        className="dq-btn dq-btn-primary dq-btn-lg"
                    >
                        <LuNavigation size={20} /> Get directions
                    </a>
                </div>

                <div className="dq-location">
                    <div className="dq-map">
                        <iframe
                            title="Quest map"
                            src={`https://maps.google.com/maps?q=${quest.locLat},${quest.locLng}&z=16&output=embed`}
                            loading="lazy"
                        />
                        <div className="dq-map-card">
                            <span className="dq-checkpoint-icon dq-round"><LuMapPin size={22} /></span>
                            <div>
                                <strong>Quest checkpoint</strong>
                                <small>Complete verification within the 500m radius.</small>
                            </div>
                        </div>
                    </div>

                    <div className="dq-card dq-location-side">
                        <span className="dq-icon-box"><CategoryIcon category={quest.category} size={26} /></span>
                        <p className="dq-cat mt-4">{quest.category.toUpperCase()}</p>
                        <h3>{quest.checkpoint}</h3>
                        <p className="dq-muted small">{quest.description}</p>
                        <div className="dq-green-note">
                            <LuShieldCheck size={22} />
                            Go to the marked place, then verify your location from the quest.
                        </div>
                        <Link to="/quests" className="dq-btn dq-btn-outline w-100 mt-4">Back to quests</Link>
                    </div>
                </div>
            </main>
        </>
    )
}
