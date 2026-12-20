import React, { useEffect } from "react"
import { Alert, Label, Spinner } from "reactstrap"
import { Formik, Form, Field, ErrorMessage } from "formik"
import { LuAtSign, LuLock } from "react-icons/lu"
import { loginValidationSchema } from "../validations/dareQuestValidations.jsx"
import { adminLoginThunk, clearAdminMessage } from "../features/adminSlice.jsx"
import { useDispatch, useSelector } from "react-redux"
import { Link, useNavigate } from "react-router-dom"
import Logo from "./Logo"

export default function AdminLogin() {
    const { isLoading, isError, message } = useSelector((state) => state.admin)
    const dispatch = useDispatch()
    const navigate = useNavigate()

    useEffect(() => {
        dispatch(clearAdminMessage())
    }, [dispatch])

    const initialValues = {
        email: "",
        password: ""
    }

    const handleAdminLogin = async (values, { resetForm }) => {
        const result = await dispatch(adminLoginThunk(values))
        if (adminLoginThunk.fulfilled.match(result)) {
            resetForm()
            navigate("/admin", { replace: true })
        }
    }

    return (
        <>
            <header className="dq-header">
                <div className="dq-header-inner">
                    <div className="d-flex align-items-center gap-2">
                        <Logo />
                        <span className="dq-admin-pill">Admin</span>
                    </div>
                    <span className="dq-admin-access">Admin access</span>
                    <Link to="/" className="dq-btn dq-btn-outline dq-btn-sm">Back to home</Link>
                </div>
            </header>

            <main className="dq-auth dq-auth-sm">
                <h1 className="dq-page-title">Admin sign in</h1>
                <p className="dq-muted">Sign in to manage DareQuest.</p>

                <Formik
                    initialValues={initialValues}
                    validationSchema={loginValidationSchema}
                    onSubmit={handleAdminLogin}
                >
                    <Form className="dq-card dq-form-card">
                        {
                            (isError) &&
                            <Alert color="danger" className="dq-alert dq-alert-error">{message}</Alert>
                        }

                        <Label className="dq-label" for="email">Email address</Label>
                        <div className="dq-input-wrap">
                            <LuAtSign size={20} className="dq-input-icon" />
                            <Field type="email" name="email" id="email" placeholder="admin@example.com" className="dq-input" />
                        </div>
                        <ErrorMessage name="email" component="p" className="dq-error" />

                        <Label className="dq-label" for="password">Password</Label>
                        <div className="dq-input-wrap">
                            <LuLock size={20} className="dq-input-icon" />
                            <Field type="password" name="password" id="password" placeholder="Enter password" className="dq-input" />
                        </div>
                        <ErrorMessage name="password" component="p" className="dq-error" />

                        <button type="submit" className="dq-btn dq-btn-primary w-100 mt-4">
                            {
                                isLoading ?
                                    <Spinner size="sm" />
                                    :
                                    "Sign in"
                            }
                        </button>
                    </Form>
                </Formik>
            </main>
        </>
    )
}
