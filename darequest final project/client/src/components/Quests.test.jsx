import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import Quests from "./Quests";

import userEvent from "@testing-library/user-event";

// Test data - the same quests as the database
const testQuests = [
    { questId: 1, title: "Golden Hour Hunter", category: "Creative", city: "Matrah", checkpoint: "Mutrah Corniche, by the fish market entrance", points: 250 },
    { questId: 2, title: "Hidden Trail", category: "Explore", city: "Muscat", checkpoint: "Riyam Park main gate", points: 450 },
    { questId: 3, title: "5K City Dash", category: "Fitness", city: "Muscat", checkpoint: "Qurum Natural Park running track", points: 600 }
]

const myStore = configureStore(
    {
        reducer: {
            user: (state = {
                currentUser: {
                    _id: "1",
                    fullName: "Rawan Said",
                    email: "rawan@example.com",
                    isAdmin: true,
                    totalPoints: 1240,
                    questsCompleted: 18,
                    streak: 7
                }
            }) => state,
            quest: (state = { quests: testQuests, isLoading: false }) => state,
            progress: (state = {
                joins: [{ questId: 3, isVerified: true }],
                submissions: [],
                isLoading: false,
                isError: false,
                message: null
            }) => state
        }
    }
)

describe("To test the Quests dashboard !", () => {

    const renderQuests = () => {
        render(
            <Provider store={myStore}>
                <BrowserRouter>
                    <Quests />
                </BrowserRouter>
            </Provider>
        )
    }

    it("1. To test all 3 quests and the user's points are shown : ", () => {
        renderQuests()
        expect(screen.getAllByTestId("questCard").length).toBe(3)
        expect(screen.getByText("1,240")).toBeInTheDocument()
    })

    it("2. To test the search box filters the quests : ", async () => {
        renderQuests()
        const user = userEvent.setup()

        await user.type(screen.getByTestId("searchBox"), "trail")
        expect(screen.getAllByTestId("questCard").length).toBe(1)
        expect(screen.getByText("Hidden Trail")).toBeInTheDocument()
    })

    it("3. To test the Fitness category button : ", async () => {
        renderQuests()
        const user = userEvent.setup()

        await user.click(screen.getByRole("button", { name: "Fitness" }))
        expect(screen.getAllByTestId("questCard").length).toBe(1)
        expect(screen.getByText("5K City Dash")).toBeInTheDocument()
    })

    it("4. To test a joined quest shows 'Joined' instead of 'Join quest' : ", () => {
        renderQuests()
        expect(screen.getByText("Joined")).toBeInTheDocument()
        expect(screen.getAllByText("Join quest").length).toBe(2)
    })
})
