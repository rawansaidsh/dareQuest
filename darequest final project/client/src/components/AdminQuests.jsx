import React, { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { Modal } from "reactstrap"
import { getQuestsThunk, deleteQuestThunk } from "../features/questSlice.jsx"
import { selectQuestToEdit } from "../features/adminSlice.jsx"
import AdminNav from "./AdminNav"

export default function AdminQuests() {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const currentAdmin = useSelector((state) => state.admin.currentAdmin)
    const { quests, isSuccess, isError, message } = useSelector((state) => state.quest)

    // Delete confirmation pop-up
    const [deleteModal, setDeleteModal] = useState(false)
    const [questToDelete, setQuestToDelete] = useState(null)

    useEffect(() => {
        dispatch(getQuestsThunk())
    }, [dispatch])

    const handleCreate = () => {
        dispatch(selectQuestToEdit(null))
        navigate("/admin/create-quest")
    }

    const handleEdit = (quest) => {
        dispatch(selectQuestToEdit(quest))
        navigate("/admin/edit-quest")
    }

    const openDelete = (quest) => {
        setQuestToDelete(quest)
        setDeleteModal(true)
    }

    const handleDelete = async () => {
        await dispatch(deleteQuestThunk({ questId: questToDelete.questId, adminEmail: currentAdmin.email }))
        await dispatch(getQuestsThunk())
        setDeleteModal(false)
    }

    return (
        <>
            <AdminNav />

            <main className="dq-admin-page">
                <div className="d-flex justify-content-between align-items-start">
                    <div>
                        <h1 className="dq-page-title dq-title-xl">Manage quests</h1>
                        <p className="dq-muted mb-4">Create, edit, or delete challenges for players.</p>
                    </div>
                    <button className="dq-btn dq-btn-primary dq-btn-sm mt-2" onClick={handleCreate}>+ Create quest</button>
                </div>

                {/* "Quest created." / "Quest changes saved." / "Quest deleted." */}
                {
                    (message && (isSuccess || isError)) &&
                    <div className={isError ? "dq-admin-banner dq-admin-banner-error" : "dq-admin-banner"}>{message}</div>
                }

                <div className="dq-card dq-table-card">
                    <table className="dq-table">
                        <thead>
                            <tr>
                                <th>Quest</th>
                                <th>Category</th>
                                <th>Location</th>
                                <th>Points</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                (quests.length == 0) ?
                                    <tr>
                                        <td colSpan="5" className="text-center dq-muted">No quests yet.</td>
                                    </tr>
                                    :
                                    quests.map((quest) => {
                                        return (
                                            <tr key={quest.questId}>
                                                <td><strong>{quest.title}</strong></td>
                                                <td>{quest.category}</td>
                                                <td className="dq-table-muted">{quest.checkpoint}</td>
                                                <td><strong>{quest.points}</strong></td>
                                                <td>
                                                    <button className="dq-btn dq-btn-outline dq-btn-xs" onClick={() => handleEdit(quest)}>Edit</button>
                                                    <button className="dq-btn dq-btn-light-red dq-btn-xs ms-1" onClick={() => openDelete(quest)}>Delete</button>
                                                </td>
                                            </tr>
                                        )
                                    })
                            }
                        </tbody>
                    </table>
                </div>
            </main>

            {/* Confirm deletion pop-up */}
            <Modal
                isOpen={deleteModal}
                toggle={() => setDeleteModal(false)}
                centered
                className="dq-confirm-dialog"
                contentClassName="dq-confirm"
            >
                <span className="dq-confirm-tag">Confirm deletion</span>
                <h2>Delete quest?</h2>
                <strong>{questToDelete?.title}</strong>
                <p>This removes the quest from the admin list. You can't undo this action.</p>
                <div className="d-flex justify-content-end gap-2">
                    <button className="dq-btn dq-btn-outline dq-btn-sm" onClick={() => setDeleteModal(false)}>Cancel</button>
                    <button className="dq-btn dq-btn-light-red dq-btn-sm" onClick={handleDelete}>Delete quest</button>
                </div>
            </Modal>
        </>
    )
}
