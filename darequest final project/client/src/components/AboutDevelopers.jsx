import React from "react"
import { Link } from "react-router-dom"
import { LuArrowLeft, LuUser } from "react-icons/lu"
import Header from "./Header"

const developers = [
    { name: "Rawan Al Shanfari", id: "16S19201", role: "Frontend & Backend", tasks: "Player screens, admin screens, Redux slices, Express API" },
    { name: "Weam Al Maharbi", id: "16J2135", role: "Frontend & Backend", tasks: "Player screens, admin screens, MongoDB, Location-Based Service" }
]

const references = [
    "CSSE4103 lecture and lab examples (postITApp, mern-docker, week 1-14 classwork)",
    "React documentation - react.dev",
    "Redux Toolkit documentation - redux-toolkit.js.org",
    "React Router documentation - reactrouter.com",
    "Express documentation - expressjs.com",
    "Mongoose documentation - mongoosejs.com",
    "Formik & Yup documentation",
    "Bootstrap 5 & Reactstrap documentation",
    "React Icons (Lucide icon set) - react-icons.github.io",
    "bcrypt package (password hashing) - npmjs.com/package/bcrypt",
    "Google Maps embed & Geolocation API (MDN Web Docs)",
    "Vitest & React Testing Library documentation",
    "Docker documentation - docs.docker.com"
]

const aiTools = [
    "Claude (Anthropic) - used to help us explain the code."
]

export default function AboutDevelopers() {
    return (
        <>
            <Header>
                <Link to="/" className="dq-btn dq-btn-outline"><LuArrowLeft size={20} /> Back to home</Link>
            </Header>

            <main className="dq-page">
                <p className="dq-eyebrow">CSSE4103 PROJECT</p>
                <h1 className="dq-page-title dq-title-xl">About the developers</h1>
                <p className="dq-muted dq-text-lg">The team behind DareQuest and the resources we used.</p>

                <div className="dq-grid-2 mt-4">
                    {
                        developers.map((dev) => {
                            return (
                                <div className="dq-card p-4" key={dev.name}>
                                    <span className="dq-icon-box"><LuUser size={26} /></span>
                                    <h3 className="mt-3 mb-1">{dev.name}</h3>
                                    <p className="dq-muted mb-2">{dev.id}</p>
                                    <span className="dq-pill">{dev.role}</span>
                                    <p className="mt-3 mb-0">{dev.tasks}</p>
                                </div>
                            )
                        })
                    }
                </div>

                <div className="dq-card mt-4 p-4">
                    <h2 className="dq-section-title dq-title-sm">External references</h2>
                    <ul className="dq-list">
                        {
                            references.map((ref) => {
                                return <li key={ref}>{ref}</li>
                            })
                        }
                    </ul>
                </div>

                <div className="dq-card mt-4 p-4">
                    <h2 className="dq-section-title dq-title-sm">AI tools used</h2>
                    <ul className="dq-list">
                        {
                            aiTools.map((tool) => {
                                return <li key={tool}>{tool}</li>
                            })
                        }
                    </ul>
                </div>
            </main>
        </>
    )
}
