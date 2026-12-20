import React from "react"
import { Link } from "react-router-dom"

export default function Footer() {
    return (
        <>
            <footer className="dq-footer">
                © 2026 DareQuest · <Link to="/about">About the developers</Link>
            </footer>
        </>
    )
}
