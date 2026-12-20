import React, { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Link } from "react-router-dom"
import { LuMapPin, LuArrowRight, LuCompass, LuTrophy } from "react-icons/lu"
import { getQuestsThunk } from "../features/questSlice.jsx"
import Header from "./Header"
import Footer from "./Footer"
import CategoryIcon from "./CategoryIcon"
import matrahImg from "../assets/matrah.png"

export default function Landing() {
    const dispatch = useDispatch()
    const email = useSelector((state) => state.user.currentUser?.email)
    const allQuests = useSelector((state) => state.quest.quests)

    useEffect(() => {
        dispatch(getQuestsThunk())
    }, [dispatch])

    return (
        <>
            <Header>
                <nav className="dq-nav">
                    <a href="#featured">Featured quests</a>
                    <a href="#how">How it works</a>
                    <Link to="/admin-login" className="dq-nav-admin">Admin</Link>
                </nav>
                {
                    (email) ?
                        <Link to="/quests" className="dq-btn dq-btn-outline">My quests</Link>
                        :
                        <Link to="/login" className="dq-btn dq-btn-outline">Sign in</Link>
                }
            </Header>

            <main className="dq-landing">
                <section className="dq-hero" style={{ backgroundImage: `url(${matrahImg})` }}>
                    <div className="dq-hero-content">
                        <span className="dq-hero-tag"><LuMapPin size={18} /> MADE FOR MUSCAT</span>
                        <h1 className="dq-hero-title">
                            Your city.<br />
                            <span>Your next quest.</span>
                        </h1>
                        <p className="dq-hero-text">
                            Explore Muscat through real-world challenges. Discover new places,
                            complete quests, and earn points along the way.
                        </p>
                        <div className="dq-hero-buttons">
                            <Link to="/quests" className="dq-btn dq-btn-light">Explore quests <LuArrowRight size={18} /></Link>
                            <Link to="/register" className="dq-btn dq-btn-dark">Create account</Link>
                        </div>
                    </div>
                    <span className="dq-hero-place"><LuMapPin size={16} /> Mutrah Corniche, Muscat</span>
                </section>

                <section id="featured" className="dq-section">
                    <div className="dq-section-head">
                        <div>
                            <p className="dq-eyebrow">FIND YOUR CHALLENGE</p>
                            <h2 className="dq-section-title">Featured quests</h2>
                            <p className="dq-muted">Pick a new way to explore the city.</p>
                        </div>
                        <Link to="/register" className="dq-link">Get started <LuArrowRight size={18} /></Link>
                    </div>

                    <div className="dq-grid-3">
                        {
                            // Only the first 3 quests are featured
                            allQuests.slice(0, 3).map((quest) => {
                                return (
                                    <div className="dq-feature-card" key={quest.questId}>
                                        <div className="dq-feature-top">
                                            <span className={"dq-icon-box dq-cat-" + quest.category.toLowerCase()}>
                                                <CategoryIcon category={quest.category} size={22} />
                                            </span>
                                            <span className="dq-feature-cat">{quest.category.toUpperCase()}</span>
                                        </div>
                                        <h3>{quest.title}</h3>
                                        <div className="dq-feature-bottom">
                                            <span className="dq-muted"><LuMapPin size={18} /> {quest.city.toUpperCase()}</span>
                                            <span className="dq-pill">+{quest.points} pts</span>
                                        </div>
                                    </div>
                                )
                            })
                        }
                    </div>
                </section>

                <section id="how" className="dq-how">
                    <h2 className="dq-section-title">How it works</h2>
                    <div className="dq-grid-3">
                        <div className="dq-how-step">
                            <span className="dq-how-icon"><LuCompass size={22} /></span>
                            <div>
                                <h4>Pick a quest</h4>
                                <p>Find a challenge that fits your interests, from scenic hikes to photo walks.</p>
                            </div>
                        </div>
                        <div className="dq-how-step">
                            <span className="dq-how-icon"><LuMapPin size={22} /></span>
                            <div>
                                <h4>Reach the checkpoint</h4>
                                <p>Head to the marked spot and verify your location when you arrive.</p>
                            </div>
                        </div>
                        <div className="dq-how-step">
                            <span className="dq-how-icon"><LuTrophy size={22} /></span>
                            <div>
                                <h4>Submit proof and earn points</h4>
                                <p>Upload proof of your adventure and track your progress as you go.</p>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </>
    )
}
