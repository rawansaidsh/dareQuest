import React, { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { Modal, Alert } from "reactstrap"
import { LuX, LuMapPin, LuExternalLink, LuShieldCheck, LuCheck, LuNavigation, LuUpload } from "react-icons/lu"
import { joinQuestThunk, getJoinsThunk, verifyLocationThunk, addSubmissionThunk, getSubmissionsThunk, clearProgressMessage } from "../features/progressSlice.jsx"
import { selectQuest } from "../features/questSlice.jsx"
import CategoryIcon from "./CategoryIcon"

// Pop-up with the quest details, location check and proof upload
export default function QuestDetails({ isOpen, toggle, quest }) {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const currentUser = useSelector((state) => state.user.currentUser)
    const myJoins = useSelector((state) => state.progress.joins)
    const mySubmissions = useSelector((state) => state.progress.submissions)
    const { isLoading, isError, message } = useSelector((state) => state.progress)

    const [fileName, setFileName] = useState("")
    const [photo, setPhoto] = useState("") // the chosen photo as text (data URL)
    const [locating, setLocating] = useState(false)

    // Remove old messages every time a quest is opened
    useEffect(() => {
        dispatch(clearProgressMessage())
    }, [dispatch, quest])

    if (!quest) {
        return null
    }

    const myJoin = myJoins.find((join) => join.questId == quest.questId)
    const mySubmission = mySubmissions.find((sub) => sub.questId == quest.questId)

    const isVerified = (myJoin && myJoin.isVerified)
    const showSteps = (myJoin && (!mySubmission || mySubmission.status == "rejected"))

    const handleJoin = async () => {
        await dispatch(joinQuestThunk({ email: currentUser.email, questId: quest.questId }))
        await dispatch(getJoinsThunk(currentUser.email))
    }

    // Get the real GPS position, then the server checks the distance
    const handleVerify = () => {
        if (!navigator.geolocation) {
            alert("Geolocation is not supported by your browser.")
            return
        }
        setLocating(true)
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                await dispatch(verifyLocationThunk({
                    email: currentUser.email,
                    questId: quest.questId,
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                }))
                await dispatch(getJoinsThunk(currentUser.email))
                setLocating(false)
            },
            (error) => {
                console.error(error.message)
                alert("Unable to retrieve your location. Please check location permissions.")
                setLocating(false)
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        )
    }

    // Read the chosen photo as text so it can be saved in MongoDB
    const handleFile = (e) => {
        const file = e.target.files[0]
        if (!file) {
            return
        }
        if (file.size > 5 * 1024 * 1024) {
            alert("Please choose a photo smaller than 5 MB.")
            return
        }
        setFileName(file.name)
        const reader = new FileReader()
        reader.onload = () => {
            setPhoto(reader.result)
        }
        reader.readAsDataURL(file)
    }

    const handleSubmitProof = async () => {
        const result = await dispatch(addSubmissionThunk({ email: currentUser.email, questId: quest.questId, fileName: fileName, photo: photo }))
        if (addSubmissionThunk.fulfilled.match(result)) {
            setFileName("")
            setPhoto("")
            await dispatch(getSubmissionsThunk(currentUser.email))
        }
    }

    // Close the pop-up and forget the chosen file
    const handleClose = () => {
        setFileName("")
        setPhoto("")
        toggle()
    }

    // Show this quest on the map page
    const handleViewMap = () => {
        dispatch(selectQuest(quest))
        navigate("/quest-location")
    }

    return (
        <>
            <Modal
                isOpen={isOpen}
                toggle={handleClose}
                centered
                className="dq-modal-dialog"
                contentClassName="dq-modal"
            >
                <div className="dq-modal-top">
                    <span className="dq-icon-box"><CategoryIcon category={quest.category} size={26} /></span>
                    <button className="dq-close" onClick={handleClose} aria-label="Close"><LuX size={22} /></button>
                </div>

                <p className="dq-cat mt-4">{quest.category.toUpperCase()}</p>
                <h2 className="dq-modal-title">{quest.title}</h2>
                <p className="dq-muted">{quest.description}</p>

                <div className="dq-checkpoint">
                    <span className="dq-checkpoint-icon"><LuMapPin size={26} /></span>
                    <div className="flex-grow-1">
                        <small>Quest checkpoint</small>
                        <strong>{quest.checkpoint}</strong>
                        <small>{quest.city.toUpperCase()}, Oman</small>
                    </div>
                    <a href="#" className="dq-link-small" onClick={(e) => { e.preventDefault(); handleViewMap() }}>
                        View map <LuExternalLink size={16} />
                    </a>
                </div>

                <div className="dq-box">
                    <LuShieldCheck size={22} className="dq-box-icon" />
                    <div>
                        <strong>Completion requirement</strong>
                        <p>{quest.requirement}</p>
                    </div>
                </div>

                {
                    (message) &&
                    <Alert color={isError ? "danger" : "success"} className={isError ? "dq-alert dq-alert-error" : "dq-alert dq-alert-success"}>{message}</Alert>
                }

                {/* Not joined yet */}
                {
                    (!myJoin) &&
                    <button className="dq-btn dq-btn-primary dq-btn-lg w-100" onClick={handleJoin}>
                        Join quest · +{quest.points} pts
                    </button>
                }

                {/* Proof already sent */}
                {
                    (mySubmission && mySubmission.status == "pending") &&
                    <div className="dq-alert dq-alert-info">Your proof <b>{mySubmission.fileName}</b> is waiting for admin review.</div>
                }
                {
                    (mySubmission && mySubmission.status == "approved") &&
                    <div className="dq-alert dq-alert-success">Quest completed! You earned {mySubmission.pointsAwarded} points.</div>
                }
                {
                    (mySubmission && mySubmission.status == "rejected") &&
                    <div className="dq-alert dq-alert-error">Your last proof was rejected. You can submit a new one.</div>
                }

                {/* Joined: 1. verify location  2. upload proof */}
                {
                    (showSteps) &&
                    <>
                        <div className="dq-step">
                            <span className={isVerified ? "dq-step-num done" : "dq-step-num"}>
                                {isVerified ? <LuCheck size={14} /> : "1"}
                            </span>
                            <div className="flex-grow-1">
                                <strong>Verify your location</strong>
                                <small>
                                    {
                                        (isVerified) ?
                                            "Verified · " + myJoin.distance + "m from the checkpoint"
                                            :
                                            "You must be within 500m of the checkpoint."
                                    }
                                </small>
                            </div>
                            {
                                (!isVerified) &&
                                <button className="dq-btn dq-btn-outline dq-btn-sm" onClick={handleVerify} disabled={locating}>
                                    <LuNavigation size={18} /> {locating ? "Locating..." : "Verify"}
                                </button>
                            }
                        </div>

                        <div className={isVerified ? "dq-step" : "dq-step disabled"}>
                            <span className="dq-step-num">2</span>
                            <div className="flex-grow-1">
                                <strong>Upload photo or proof</strong>
                                <small>{fileName ? fileName : "JPG, PNG, or activity screenshot"}</small>
                            </div>
                            <label className="dq-link-small dq-file-label">
                                <LuUpload size={18} /> Choose file
                                <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png"
                                    onChange={handleFile}
                                    disabled={!isVerified}
                                    hidden
                                />
                            </label>
                        </div>

                        <button
                            className="dq-btn dq-btn-primary dq-btn-lg w-100"
                            onClick={handleSubmitProof}
                            disabled={!isVerified || photo == "" || isLoading}
                        >
                            Submit quest proof
                        </button>
                    </>
                }
            </Modal>
        </>
    )
}
