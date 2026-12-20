import { configureStore } from "@reduxjs/toolkit";
import userReducer from "../features/userSlice.jsx"
import questReducer from "../features/questSlice.jsx"
import progressReducer from "../features/progressSlice.jsx"
import adminReducer from "../features/adminSlice.jsx"

const dareQuestStore = configureStore(
    {
        reducer: {
            user: userReducer,
            quest: questReducer,
            progress: progressReducer,
            admin: adminReducer
        }
    }
)

export default dareQuestStore
