import React, { useEffect } from "react"
import { Alert, Label, Spinner } from "reactstrap"
import { Formik, Form, Field, ErrorMessage } from "formik"
import { LuAtSign, LuLock } from "react-icons/lu"
import { loginValidationSchema } from "../validations/dareQuestValidations.jsx"
import { Link, useNavigate } from "react-router-dom"
import { loginThunk, clearMessage } from "../features/userSlice.jsx"
import { useDispatch, useSelector } from "react-redux"
import Header from "./Header"

export default function Login() {
    const { isLoading, isError, message } = useSelector((state) => state.user)
    const dispatch = useDispatch()
    const navigate = useNavigate()

    // Remove old messages from other pages
    useEffect(() => {
        dispatch(clearMessage())
    }, [dispatch])

    const initialValues = {
        email: "",
        password: ""
    }

    const handleLogin = async (values, { resetForm }) => {
        const result = await dispatch(loginThunk(values))
        if (loginThunk.fulfilled.match(result)) {
            resetForm()
            navigate("/quests", { replace: true })
        }
    }

    return (
        <>
            <Header>
                <Link to="/" className="dq-btn dq-btn-outline">Back to home</Link>
            </Header>

            <main className="dq-auth">
                <h1 className="dq-page-title">Welcome back</h1>
                <p className="dq-muted">Sign in to continue your quests.</p>

                <Formik
                    initialValues={initialValues}
                    validationSchema={loginValidationSchema}
                    onSubmit={handleLogin}
                >
                    <Form className="dq-card dq-form-card">
                        {
                            (isError) &&
                            <Alert color="danger" className="dq-alert dq-alert-error">{message}</Alert>
                        }

                        <Label className="dq-label" for="email">Email address</Label>
                        <div className="dq-input-wrap">
                            <LuAtSign size={20} className="dq-input-icon" />
                            <Field
                                data-testid="inputEmail"
                                type="email"
                                name="email"
                                id="email"
                                placeholder="you@example.com"
                                className="dq-input"
                            />
                        </div>
                        <ErrorMessage name="email" component="p" className="dq-error" />

                        <Label className="dq-label" for="password">Password</Label>
                        <div className="dq-input-wrap">
                            <LuLock size={20} className="dq-input-icon" />
                            <Field
                                data-testid="inputPassword"
                                type="password"
                                name="password"
                                id="password"
                                placeholder="Enter your password"
                                className="dq-input"
                            />
                        </div>
                        <ErrorMessage name="password" component="p" className="dq-error" />

                        <div className="text-end mt-3 mb-4">
                            <Link to="/forgot-password" className="dq-link-small">Forgot password?</Link>
                        </div>

                        <button type="submit" className="dq-btn dq-btn-primary w-100" data-testid="loginBtn">
                            {
                                isLoading ?
                                    <Spinner size="sm" />
                                    :
                                    "Sign in"
                            }
                        </button>

                        <hr className="dq-divider" />
                        <div className="text-center">
                            <Link to="/register" className="dq-link-small">Create a new account</Link>
                        </div>
                    </Form>
                </Formik>
            </main>
        </>
    )
}
