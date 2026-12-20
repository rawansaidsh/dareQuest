import React, { useEffect } from "react"
import { Alert, Label, Spinner } from "reactstrap"
import { Formik, Form, Field, ErrorMessage } from "formik"
import { LuAtSign } from "react-icons/lu"
import { forgotValidationSchema } from "../validations/dareQuestValidations.jsx"
import { checkEmailThunk, clearMessage } from "../features/userSlice.jsx"
import { useDispatch, useSelector } from "react-redux"
import { Link, useNavigate } from "react-router-dom"
import Header from "./Header"

export default function ForgotPassword() {
    const { isLoading, isError, message } = useSelector((state) => state.user)
    const dispatch = useDispatch()
    const navigate = useNavigate()

    useEffect(() => {
        dispatch(clearMessage())
    }, [dispatch])

    // If the email has an account, the server sends it back and we go to the reset page
    const handleCheckEmail = async (values) => {
        const result = await dispatch(checkEmailThunk(values.email))
        if (checkEmailThunk.fulfilled.match(result)) {
            navigate("/reset-password")
        }
    }

    return (
        <>
            <Header>
                <Link to="/" className="dq-btn dq-btn-outline">Back to home</Link>
            </Header>

            <main className="dq-auth">
                <h1 className="dq-page-title">Forgot password</h1>
                <p className="dq-muted">Enter your account email address to reset your password.</p>

                <Formik
                    initialValues={{ email: "" }}
                    validationSchema={forgotValidationSchema}
                    onSubmit={handleCheckEmail}
                >
                    <Form className="dq-card dq-form-card">
                        {
                            (isError) &&
                            <Alert color="danger" className="dq-alert dq-alert-error">{message}</Alert>
                        }

                        <Label className="dq-label" for="email">Email address</Label>
                        <div className="dq-input-wrap">
                            <LuAtSign size={20} className="dq-input-icon" />
                            <Field type="email" name="email" id="email" placeholder="you@example.com" className="dq-input" />
                        </div>
                        <ErrorMessage name="email" component="p" className="dq-error" />

                        <button type="submit" className="dq-btn dq-btn-primary w-100 mt-4">
                            {
                                isLoading ?
                                    <Spinner size="sm" />
                                    :
                                    "Continue"
                            }
                        </button>

                        <hr className="dq-divider" />
                        <div className="text-center">
                            <Link to="/login" className="dq-link-small">Back to sign in</Link>
                        </div>
                    </Form>
                </Formik>
            </main>
        </>
    )
}
