import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios"

// Quests the player joined
export const getJoinsThunk = createAsyncThunk("progressSlice/getJoinsThunk", async (email, { rejectWithValue }) => {
    try {
        const myResult = await axios.get("https://darequest-server.onrender.com/getJoins/" + email)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

// Proof the player submitted
export const getSubmissionsThunk = createAsyncThunk("progressSlice/getSubmissionsThunk", async (email, { rejectWithValue }) => {
    try {
        const myResult = await axios.get("https://darequest-server.onrender.com/getSubmissions/" + email)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const joinQuestThunk = createAsyncThunk("progressSlice/joinQuestThunk", async (joinData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post("https://darequest-server.onrender.com/joinQuest", joinData)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

// Sends the real GPS position - the server checks the 500m radius
export const verifyLocationThunk = createAsyncThunk("progressSlice/verifyLocationThunk", async (locationData, { rejectWithValue }) => {
    try {
        const myResult = await axios.put("https://darequest-server.onrender.com/verifyLocation", locationData)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const addSubmissionThunk = createAsyncThunk("progressSlice/addSubmissionThunk", async (proofData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post("https://darequest-server.onrender.com/addSubmission", proofData)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

const initialState = {
    joins: [], // from the joins collection
    submissions: [], // from the submissions collection
    message: null,
    isLoading: false,
    isError: false,
    isSuccess: false
}

const progressSlice = createSlice(
    {
        name: "progressSlice",
        initialState,
        reducers: {
            clearProgressMessage: (state) => {
                state.message = null
                state.isError = false
                state.isSuccess = false
            }
        },
        extraReducers:
            (builder) => {
                builder
                    // Joins
                    .addCase(getJoinsThunk.fulfilled, (state, action) => {
                        state.joins = action.payload.userJoins;
                    })

                    // Submissions
                    .addCase(getSubmissionsThunk.fulfilled, (state, action) => {
                        state.submissions = action.payload.userSubmissions;
                    })

                    // Join quest
                    .addCase(joinQuestThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(joinQuestThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.message = action.payload.message;
                    })
                    .addCase(joinQuestThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // Verify location
                    .addCase(verifyLocationThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                        state.message = null;
                    })
                    .addCase(verifyLocationThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.message = action.payload.message;
                    })
                    .addCase(verifyLocationThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // Submit proof
                    .addCase(addSubmissionThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(addSubmissionThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.message = action.payload.message;
                    })
                    .addCase(addSubmissionThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })
            }
    }
)

export const { clearProgressMessage } = progressSlice.actions
export default progressSlice.reducer
