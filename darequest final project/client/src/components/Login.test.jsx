import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import Login from "./Login";

import userEvent from "@testing-library/user-event";

const myStore = configureStore(
    {
        reducer: {
            user: (state = {
                currentUser: {},
                isLoading: false,
                isError: false,
                isSuccess: false,
                message: null
            }) => state
        }
    }
)

describe("To test the Login component !", () => {

    const renderLogin = () => {
        render(
            <Provider store={myStore}>
                <BrowserRouter>
                    <Login />
                </BrowserRouter>
            </Provider>
        )
    }

    it("1. To test the email format : ", async () => {
        renderLogin()
        const user = userEvent.setup()
        const inputEmail = screen.getByTestId("inputEmail")
        const emailRegEx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        await user.type(inputEmail, "rawan@example.com")
        expect(emailRegEx.test(inputEmail.value)).toBe(true)
    })

    it("2. To test empty email and password show error messages : ", async () => {
        renderLogin()
        const user = userEvent.setup()

        await user.click(screen.getByTestId("loginBtn"))
        expect(await screen.findByText("Email cant be empty!")).toBeInTheDocument()
        expect(await screen.findByText("Password cant be empty!")).toBeInTheDocument()
    })

    it("3. To test a wrong email format shows an error message : ", async () => {
        renderLogin()
        const user = userEvent.setup()

        await user.type(screen.getByTestId("inputEmail"), "rawan.example.com")
        await user.click(screen.getByTestId("loginBtn"))
        expect(await screen.findByText("Enter a valid email!")).toBeInTheDocument()
    })
})
