import React, { useEffect, useState } from "react"
import { Alert, Label, Spinner } from "reactstrap"
import { Formik, Form, Field, ErrorMessage } from "formik"
import { LuLock, LuEye, LuEyeOff, LuArrowRight, LuArrowLeft } from "react-icons/lu"
import { resetValidationSchema } from "../validations/dareQuestValidations.jsx"
import { resetPasswordThunk, clearMessage } from "../features/userSlice.jsx"
import { useDispatch, useSelector } from "react-redux"
import { Link, Navigate, useNavigate } from "react-router-dom"
import Header from "./Header"

export default function ResetPassword() {
    const { isLoading, isError, message, resetEmail } = useSelector((state) => state.user)
    const dispatch = useDispatch()
    const navigate = useNavigate()

    const [showNew, setShowNew] = useState(false)
    const [showConfirm, setShowConfirm] = useState(false)

    useEffect(() => {
        dispatch(clearMessage())
    }, [dispatch])

    const initialValues = {
        newPassword: "",
        confirmPassword: ""
    }

    const handleReset = async (values) => {
        const result = await dispatch(resetPasswordThunk({ email: resetEmail, passwordData: values }))
        if (resetPasswordThunk.fulfilled.match(result)) {
            // Show the success message for 2 seconds, then go to sign in
            setTimeout(() => {
                navigate("/login")
            }, 2000)
        }
    }

    // Opened without the Forgot password page? Send the user there first
    if (!resetEmail) {
        return <Navigate to="/forgot-password" replace />
    }

    return (
        <>
            <Header>
                <Link to="/login" className="dq-btn dq-btn-outline">Sign in</Link>
            </Header>

            <main className="dq-reset-bg">
                <Formik
                    initialValues={initialValues}
                    validationSchema={resetValidationSchema}
                    onSubmit={handleReset}
                >
                    <Form className="dq-reset-card">
                        <span className="dq-icon-box dq-icon-box-lg"><LuLock size={28} /></span>
                        <h1 className="dq-page-title mt-4">Reset password</h1>
                        <p className="dq-muted dq-text-lg">Enter and confirm a new password for {resetEmail}.</p>

                        {
                            (message) &&
                            <Alert color={isError ? "danger" : "success"} className={isError ? "dq-alert dq-alert-error mt-3" : "dq-alert dq-alert-success mt-3"}>{message}</Alert>
                        }

                        <Label className="dq-label dq-label-dark" for="newPassword">New password</Label>
                        <div className="dq-input-wrap">
                            <LuLock size={20} className="dq-input-icon" />
                            <Field type={showNew ? "text" : "password"} name="newPassword" id="newPassword" className="dq-input dq-input-lg" />
                            <button type="button" className="dq-eye" onClick={() => setShowNew(!showNew)} aria-label="Show password">
                                {showNew ? <LuEyeOff size={20} /> : <LuEye size={20} />}
                            </button>
                        </div>
                        <p className="dq-help">Use at least 8 characters.</p>
                        <ErrorMessage name="newPassword" component="p" className="dq-error" />

                        <Label className="dq-label dq-label-dark" for="confirmPassword">Confirm password</Label>
                        <div className="dq-input-wrap">
                            <LuLock size={20} className="dq-input-icon" />
                            <Field type={showConfirm ? "text" : "password"} name="confirmPassword" id="confirmPassword" className="dq-input dq-input-lg" />
                            <button type="button" className="dq-eye" onClick={() => setShowConfirm(!showConfirm)} aria-label="Show password">
                                {showConfirm ? <LuEyeOff size={20} /> : <LuEye size={20} />}
                            </button>
                        </div>
                        <ErrorMessage name="confirmPassword" component="p" className="dq-error" />

                        <button type="submit" className="dq-btn dq-btn-primary dq-btn-lg w-100 mt-4">
                            {
                                isLoading ?
                                    <Spinner size="sm" />
                                    :
                                    <>Reset password <LuArrowRight size={20} /></>
                            }
                        </button>

                        <div className="text-center mt-4">
                            <Link to="/login" className="dq-link"><LuArrowLeft size={20} /> Back to sign in</Link>
                        </div>
                    </Form>
                </Formik>
            </main>
        </>
    )
}
