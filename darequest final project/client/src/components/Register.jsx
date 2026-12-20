import React, { useEffect, useState } from "react"
import { Alert, Label, Spinner } from "reactstrap"
import { Formik, Form, Field, ErrorMessage } from "formik"
import { LuUser, LuAtSign, LuLock, LuPhone, LuMapPin, LuCrosshair, LuCalendar } from "react-icons/lu"
import { registerValidationSchema } from "../validations/dareQuestValidations.jsx"
import { registerThunk, clearMessage } from "../features/userSlice.jsx"
import { useDispatch, useSelector } from "react-redux"
import { Link, useNavigate } from "react-router-dom"
import Header from "./Header"

// Cities for the Location dropdown (with their coordinates)
const cities = [
    { name: "Muscat, Oman", lat: 23.5880, lng: 58.3829 },
    { name: "Muttrah, Oman", lat: 23.6170, lng: 58.5650 },
    { name: "Seeb, Oman", lat: 23.6703, lng: 58.1891 },
    { name: "Bawshar, Oman", lat: 23.5770, lng: 58.3990 },
    { name: "Al Amarat, Oman", lat: 23.5240, lng: 58.6630 },
    { name: "Barka, Oman", lat: 23.6787, lng: 57.8860 },
    { name: "Sohar, Oman", lat: 24.3470, lng: 56.7090 },
    { name: "Rustaq, Oman", lat: 23.3908, lng: 57.4244 },
    { name: "Nizwa, Oman", lat: 22.9330, lng: 57.5330 },
    { name: "Ibri, Oman", lat: 23.2257, lng: 56.5157 },
    { name: "Ibra, Oman", lat: 22.6906, lng: 58.5334 },
    { name: "Sur, Oman", lat: 22.5667, lng: 59.5289 },
    { name: "Duqm, Oman", lat: 19.6619, lng: 57.7046 },
    { name: "Salalah, Oman", lat: 17.0151, lng: 54.0924 },
    { name: "Khasab, Oman", lat: 26.1799, lng: 56.2477 }
]

export default function Register() {
    const { isLoading, isError, message } = useSelector((state) => state.user)
    const dispatch = useDispatch()
    const navigate = useNavigate()

    const [locating, setLocating] = useState(false)

    useEffect(() => {
        dispatch(clearMessage())
    }, [dispatch])

    const initialValues = {
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
        phone: "",
        location: "Muscat, Oman",
        gender: "",
        dateOfBirth: "",
        agreeTerms: false
    }

    // The new user is signed in by the server, so go to the dashboard
    const handleRegister = async (values, { resetForm }) => {
        const result = await dispatch(registerThunk(values))
        if (registerThunk.fulfilled.match(result)) {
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
                <h1 className="dq-page-title">Create account</h1>
                <p className="dq-muted">Join DareQuest and start your first quest.</p>

                <Formik
                    initialValues={initialValues}
                    validationSchema={registerValidationSchema}
                    onSubmit={handleRegister}
                >
                    {({ setFieldValue }) => {

                        // Location icon clicked: get the real position, then choose the closest city
                        const handleMap = () => {
                            if (!navigator.geolocation) {
                                alert("Geolocation is not supported by your browser.")
                                return
                            }
                            setLocating(true)
                            navigator.geolocation.getCurrentPosition(
                                (position) => {
                                    const lat = position.coords.latitude
                                    const lng = position.coords.longitude

                                    let closest = cities[0]
                                    let smallest = 1000
                                    for (let i = 0; i < cities.length; i++) {
                                        const latDiff = cities[i].lat - lat
                                        const lngDiff = cities[i].lng - lng
                                        const diff = Math.sqrt(latDiff * latDiff + lngDiff * lngDiff)
                                        if (diff < smallest) {
                                            smallest = diff
                                            closest = cities[i]
                                        }
                                    }
                                    setFieldValue("location", closest.name)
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

                        return (
                            <Form className="dq-card dq-form-card">
                                {
                                    (isError) &&
                                    <Alert color="danger" className="dq-alert dq-alert-error">{message}</Alert>
                                }

                                {/* TextBox */}
                                <Label className="dq-label" for="fullName">Full name</Label>
                                <div className="dq-input-wrap">
                                    <LuUser size={20} className="dq-input-icon" />
                                    <Field type="text" name="fullName" id="fullName" placeholder="Your full name" className="dq-input" />
                                </div>
                                <ErrorMessage name="fullName" component="p" className="dq-error" />

                                <Label className="dq-label" for="email">Email address</Label>
                                <div className="dq-input-wrap">
                                    <LuAtSign size={20} className="dq-input-icon" />
                                    <Field type="email" name="email" id="email" placeholder="you@example.com" className="dq-input" />
                                </div>
                                <ErrorMessage name="email" component="p" className="dq-error" />

                                <Label className="dq-label" for="password">Password</Label>
                                <div className="dq-input-wrap">
                                    <LuLock size={20} className="dq-input-icon" />
                                    <Field data-testid="inputPassword" type="password" name="password" id="password" placeholder="At least 8 characters" className="dq-input" />
                                </div>
                                <ErrorMessage name="password" component="p" className="dq-error" />

                                <Label className="dq-label" for="confirmPassword">Confirm password</Label>
                                <div className="dq-input-wrap">
                                    <LuLock size={20} className="dq-input-icon" />
                                    <Field data-testid="inputConfirm" type="password" name="confirmPassword" id="confirmPassword" placeholder="Type your password again" className="dq-input" />
                                </div>
                                <ErrorMessage name="confirmPassword" component="p" className="dq-error" />

                                <div className="row">
                                    <div className="col-md-6">
                                        <Label className="dq-label" for="phone">Phone number</Label>
                                        <div className="dq-input-wrap">
                                            <LuPhone size={20} className="dq-input-icon" />
                                            <Field type="text" name="phone" id="phone" placeholder="+968 9000 0000" className="dq-input" />
                                        </div>
                                    </div>

                                    {/* Dropdown - click the pin icon to choose the closest city */}
                                    <div className="col-md-6">
                                        <Label className="dq-label" for="location">Location</Label>
                                        <div className="dq-input-wrap">
                                            <button type="button" className="dq-loc-btn" onClick={handleMap} title="Use my location" disabled={locating}>
                                                {locating ? <LuCrosshair size={20} /> : <LuMapPin size={20} />}
                                            </button>
                                            <Field as="select" name="location" id="location" className="dq-input dq-select-icon form-select">
                                                {
                                                    cities.map((city) => {
                                                        return <option key={city.name} value={city.name}>{city.name}</option>
                                                    })
                                                }
                                            </Field>
                                        </div>
                                        <ErrorMessage name="location" component="p" className="dq-error" />
                                    </div>
                                </div>

                                <div className="row">
                                    {/* Radio */}
                                    <div className="col-md-6">
                                        <span className="dq-label">Gender</span>
                                        <div className="dq-radio-row">
                                            <label className="dq-radio">
                                                <Field type="radio" name="gender" value="Male" /> Male
                                            </label>
                                            <label className="dq-radio">
                                                <Field type="radio" name="gender" value="Female" /> Female
                                            </label>
                                        </div>
                                        <ErrorMessage name="gender" component="p" className="dq-error" />
                                    </div>

                                    {/* Date-picker */}
                                    <div className="col-md-6">
                                        <Label className="dq-label" for="dateOfBirth">Date of birth</Label>
                                        <div className="dq-input-wrap">
                                            <LuCalendar size={20} className="dq-input-icon" />
                                            <Field type="date" name="dateOfBirth" id="dateOfBirth" className="dq-input" />
                                        </div>
                                        <ErrorMessage name="dateOfBirth" component="p" className="dq-error" />
                                    </div>
                                </div>

                                {/* Checkbox */}
                                <label className="dq-check mt-3">
                                    <Field type="checkbox" name="agreeTerms" />
                                    I agree to the DareQuest terms and community rules.
                                </label>
                                <ErrorMessage name="agreeTerms" component="p" className="dq-error" />

                                <button type="submit" className="dq-btn dq-btn-primary w-100 mt-4" data-testid="registerBtn">
                                    {
                                        isLoading ?
                                            <Spinner size="sm" />
                                            :
                                            "Create account"
                                    }
                                </button>

                                <hr className="dq-divider" />
                                <div className="text-center">
                                    <Link to="/login" className="dq-link-small">I already have an account</Link>
                                </div>
                            </Form>
                        )
                    }}
                </Formik>
            </main>
        </>
    )
}
