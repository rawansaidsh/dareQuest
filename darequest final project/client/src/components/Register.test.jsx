import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import Register from "./Register";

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

describe("To test the Register component !", () => {

    const renderRegister = () => {
        render(
            <Provider store={myStore}>
                <BrowserRouter>
                    <Register />
                </BrowserRouter>
            </Provider>
        )
    }

    it("1. To test different passwords show 'Passwords do not match!' : ", async () => {
        renderRegister()
        const user = userEvent.setup()

        await user.type(screen.getByTestId("inputPassword"), "password123")
        await user.type(screen.getByTestId("inputConfirm"), "password999")
        await user.click(screen.getByTestId("registerBtn"))
        expect(await screen.findByText("Passwords do not match!")).toBeInTheDocument()
    })

    it("2. To test a short password shows an error message : ", async () => {
        renderRegister()
        const user = userEvent.setup()

        await user.type(screen.getByTestId("inputPassword"), "abc")
        await user.click(screen.getByTestId("registerBtn"))
        expect(await screen.findByText("Use at least 8 characters!")).toBeInTheDocument()
    })

    it("3. To test the gender radio and terms checkbox are required : ", async () => {
        renderRegister()
        const user = userEvent.setup()

        await user.click(screen.getByTestId("registerBtn"))
        expect(await screen.findByText("Please select a gender!")).toBeInTheDocument()
        expect(await screen.findByText("You must agree to the terms!")).toBeInTheDocument()
    })
})
