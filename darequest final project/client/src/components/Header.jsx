import React from "react"
import Logo from "./Logo"

// White top bar with the logo on the left. Whatever is put inside <Header> shows on the right.
export default function Header({ children }) {
    return (
        <>
            <header className="dq-header">
                <div className="dq-header-inner">
                    <Logo />
                    {children}
                </div>
            </header>
        </>
    )
}
