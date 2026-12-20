import React, { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { Formik, Form, Field, ErrorMessage } from "formik"
import { Alert, Label } from "reactstrap"
import { LuCrosshair } from "react-icons/lu"
import { questValidationSchema } from "../validations/dareQuestValidations.jsx"
import { addQuestThunk, editQuestThunk, clearQuestMessage } from "../features/questSlice.jsx"
import AdminNav from "./AdminNav"

// Used for "Create quest" and "Edit quest" (questToEdit has the quest when editing)
export default function AdminQuestForm() {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const currentAdmin = useSelector((state) => state.admin.currentAdmin)
    const questToEdit = useSelector((state) => state.admin.questToEdit)
    const { isError, message } = useSelector((state) => state.quest)

    useEffect(() => {
        dispatch(clearQuestMessage())
    }, [dispatch])

    const initialValues = {
        adminEmail: currentAdmin.email,
        title: questToEdit?.title || "",
        description: questToEdit?.description || "",
        category: questToEdit?.category || "",
        points: questToEdit?.points || "",
        city: questToEdit?.city || "Muscat",
        checkpoint: questToEdit?.checkpoint || "",
        locLat: questToEdit?.locLat ?? "",
        locLng: questToEdit?.locLng ?? "",
        requirement: questToEdit?.requirement || ""
    }

    const handleSaveQuest = async (values) => {
        let result
        if (questToEdit) {
            result = await dispatch(editQuestThunk({ questId: questToEdit.questId, questData: values }))
        } else {
            result = await dispatch(addQuestThunk(values))
        }

        // Back to the quest list, which shows "Quest created." or "Quest changes saved."
        if (addQuestThunk.fulfilled.match(result) || editQuestThunk.fulfilled.match(result)) {
            navigate("/admin/quests")
        }
    }

    return (
        <>
            <AdminNav />

            <main className="dq-admin-page dq-admin-form-page">
                <h1 className="dq-page-title dq-title-xl">{questToEdit ? "Edit quest" : "Create quest"}</h1>
                <p className="dq-muted mb-4">
                    {questToEdit ? "Update the challenge details and save your changes." : "Add a challenge that players can discover and complete."}
                </p>

                <Formik
                    initialValues={initialValues}
                    validationSchema={questValidationSchema}
                    onSubmit={handleSaveQuest}
                >
                    {({ setFieldValue }) => {

                        // Fill latitude and longitude with the admin's current position
                        const handleMap = () => {
                            if (!navigator.geolocation) {
                                alert("Geolocation is not supported by your browser.")
                                return
                            }
                            navigator.geolocation.getCurrentPosition(
                                (position) => {
                                    setFieldValue("locLat", position.coords.latitude)
                                    setFieldValue("locLng", position.coords.longitude)
                                },
                                (error) => {
                                    console.error(error.message)
                                    alert("Unable to retrieve your location. Please check location permissions.")
                                },
                                {
                                    enableHighAccuracy: true,
                                    timeout: 10000,
                                    maximumAge: 0
                                }
                            )
                        }

                        return (
                            <Form className="dq-card dq-admin-form">
                                {
                                    (isError) &&
                                    <Alert color="danger" className="dq-alert dq-alert-error">{message}</Alert>
                                }

                                <Label className="dq-admin-label" for="title">Title</Label>
                                <Field type="text" name="title" id="title" placeholder="Enter a quest title" className="dq-admin-input" />
                                <ErrorMessage name="title" component="p" className="dq-error" />

                                <Label className="dq-admin-label" for="description">Description</Label>
                                <Field as="textarea" rows="2" name="description" id="description" placeholder="Describe the challenge" className="dq-admin-input" />

                                <div className="row">
                                    <div className="col-6">
                                        <Label className="dq-admin-label" for="category">Category</Label>
                                        <Field as="select" name="category" id="category" className="dq-admin-input form-select">
                                            <option value="" disabled>Choose a category</option>
                                            <option value="Explore">Explore</option>
                                            <option value="Fitness">Fitness</option>
                                            <option value="Creative">Creative</option>
                                        </Field>
                                        <ErrorMessage name="category" component="p" className="dq-error" />
                                    </div>
                                    <div className="col-6">
                                        <Label className="dq-admin-label" for="points">Points</Label>
                                        <Field type="number" name="points" id="points" placeholder="Enter points" className="dq-admin-input" />
                                        <ErrorMessage name="points" component="p" className="dq-error" />
                                    </div>
                                </div>

                                <Label className="dq-admin-label" for="checkpoint">Location</Label>
                                <Field type="text" name="checkpoint" id="checkpoint" placeholder="Enter a checkpoint" className="dq-admin-input" />
                                <ErrorMessage name="checkpoint" component="p" className="dq-error" />

                                {/* GPS position of the checkpoint - needed for the 500 m location check */}
                                <div className="row align-items-start mt-2">
                                    <div className="col-4">
                                        <Field type="text" name="locLat" id="locLat" placeholder="Latitude" className="dq-admin-input" />
                                        <ErrorMessage name="locLat" component="p" className="dq-error" />
                                    </div>
                                    <div className="col-4">
                                        <Field type="text" name="locLng" id="locLng" placeholder="Longitude" className="dq-admin-input" />
                                        <ErrorMessage name="locLng" component="p" className="dq-error" />
                                    </div>
                                    <div className="col-4">
                                        <button type="button" className="dq-btn dq-btn-soft dq-btn-sm w-100 dq-loc-fill" onClick={handleMap}>
                                            <LuCrosshair size={16} /> Use my location
                                        </button>
                                    </div>
                                </div>

                                <Label className="dq-admin-label" for="requirement">Completion requirements</Label>
                                <Field as="textarea" rows="2" name="requirement" id="requirement" placeholder="Explain what players should submit" className="dq-admin-input" />
                                <ErrorMessage name="requirement" component="p" className="dq-error" />

                                <div className="d-flex justify-content-end gap-2 mt-3">
                                    <button type="button" className="dq-btn dq-btn-outline dq-btn-sm" onClick={() => navigate("/admin/quests")}>Cancel</button>
                                    <button type="submit" className="dq-btn dq-btn-primary dq-btn-sm">{questToEdit ? "Save changes" : "Create quest"}</button>
                                </div>
                            </Form>
                        )
                    }}
                </Formik>
            </main>
        </>
    )
}
