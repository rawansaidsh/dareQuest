import React from "react"
import { Link } from "react-router-dom"

export default function Logo() {
    return (
        <>
            <Link to="/" className="dq-logo">
                <span className="dq-logo-icon">
                    {/* Lightning bolt from the Figma logo */}
                    <svg width="22" height="22" viewBox="0 0 24 24">
                        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill="currentColor" />
                    </svg>
                </span>
                DareQuest
            </Link>
        </>
    )
}
