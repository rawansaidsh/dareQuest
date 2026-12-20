import React, { useEffect } from "react"
import { Alert, Label, Spinner } from "reactstrap"
import { Formik, Form, Field, ErrorMessage } from "formik"
import { LuArrowLeft, LuUser, LuAtSign, LuPhone, LuMapPin } from "react-icons/lu"
import { profileValidationSchema } from "../validations/dareQuestValidations.jsx"
import { updateUserThunk, clearMessage } from "../features/userSlice.jsx"
import { useDispatch, useSelector } from "react-redux"
import { Link, useNavigate } from "react-router-dom"
import Header from "./Header"

export default function EditProfile() {
    const { currentUser, isLoading, isError, message } = useSelector((state) => state.user)
    const dispatch = useDispatch()
    const navigate = useNavigate()

    useEffect(() => {
        dispatch(clearMessage())
    }, [dispatch])

    const initialValues = {
        fullName: currentUser.fullName,
        email: currentUser.email,
        phone: currentUser.phone,
        location: currentUser.location
    }

    const handleSave = async (values) => {
        const result = await dispatch(updateUserThunk({ userId: currentUser._id, userData: values }))
        if (updateUserThunk.fulfilled.match(result)) {
            navigate("/profile")
        }
    }

    return (
        <>
            <Header>
                <Link to="/profile" className="dq-btn dq-btn-outline"><LuArrowLeft size={20} /> Back to profile</Link>
            </Header>

            <main className="dq-auth">
                <h1 className="dq-page-title">Edit profile</h1>
                <p className="dq-muted">Update your account information.</p>

                <Formik
                    initialValues={initialValues}
                    validationSchema={profileValidationSchema}
                    onSubmit={handleSave}
                >
                    <Form className="dq-card dq-form-card">
                        {
                            (isError) &&
                            <Alert color="danger" className="dq-alert dq-alert-error">{message}</Alert>
                        }

                        <Label className="dq-label" for="fullName">Full name</Label>
                        <div className="dq-input-wrap">
                            <LuUser size={20} className="dq-input-icon" />
                            <Field type="text" name="fullName" id="fullName" className="dq-input dq-input-filled" />
                        </div>
                        <ErrorMessage name="fullName" component="p" className="dq-error" />

                        <Label className="dq-label" for="email">Email address</Label>
                        <div className="dq-input-wrap">
                            <LuAtSign size={20} className="dq-input-icon" />
                            <Field type="email" name="email" id="email" className="dq-input dq-input-filled" />
                        </div>
                        <ErrorMessage name="email" component="p" className="dq-error" />

                        <Label className="dq-label" for="phone">Phone number</Label>
                        <div className="dq-input-wrap">
                            <LuPhone size={20} className="dq-input-icon" />
                            <Field type="text" name="phone" id="phone" className="dq-input dq-input-filled" />
                        </div>
                        <ErrorMessage name="phone" component="p" className="dq-error" />

                        <Label className="dq-label" for="location">Location</Label>
                        <div className="dq-input-wrap">
                            <LuMapPin size={20} className="dq-input-icon" />
                            <Field type="text" name="location" id="location" className="dq-input dq-input-filled" />
                        </div>

                        <div className="d-flex justify-content-end gap-3 mt-4">
                            <Link to="/profile" className="dq-btn dq-btn-outline dq-btn-lg">Cancel</Link>
                            <button type="submit" className="dq-btn dq-btn-primary dq-btn-lg">
                                {
                                    isLoading ?
                                        <Spinner size="sm" />
                                        :
                                        "Save changes"
                                }
                            </button>
                        </div>
                    </Form>
                </Formik>
            </main>
        </>
    )
}
