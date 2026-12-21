import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios"

export const getQuestsThunk = createAsyncThunk("questSlice/getQuestsThunk", async (_, { rejectWithValue }) => {
    try {
        const myResult = await axios.get("https://darequest-server.onrender.com/allQuests")
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const addQuestThunk = createAsyncThunk("questSlice/addQuestThunk", async (questData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post("https://darequest-server.onrender.com/addQuest", questData)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const editQuestThunk = createAsyncThunk("questSlice/editQuestThunk", async ({ questId, questData }, { rejectWithValue }) => {
    try {
        const myResult = await axios.put("https://darequest-server.onrender.com/editQuest/" + questId, questData)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const deleteQuestThunk = createAsyncThunk("questSlice/deleteQuestThunk", async ({ questId, adminEmail }, { rejectWithValue }) => {
    try {
        const myResult = await axios.delete("https://darequest-server.onrender.com/deleteQuest/" + questId + "/" + adminEmail)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

const initialState = {
    quests: [], // active quests from the quests collection
    selectedQuest: null, // quest shown on the map page
    message: null,
    isLoading: false,
    isError: false,
    isSuccess: false
}

const questSlice = createSlice(
    {
        name: "questSlice",
        initialState,
        reducers: {
            selectQuest: (state, action) => {
                state.selectedQuest = action.payload
            },
            clearQuestMessage: (state) => {
                state.message = null
                state.isError = false
                state.isSuccess = false
            }
        },
        extraReducers:
            (builder) => {
                builder
                    // All quests
                    .addCase(getQuestsThunk.pending, (state, action) => {
                        state.isLoading = true;
                    })
                    .addCase(getQuestsThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.quests = action.payload.allQuests;
                    })
                    .addCase(getQuestsThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                    })

                    // Add quest
                    .addCase(addQuestThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(addQuestThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.message = action.payload.message;
                    })
                    .addCase(addQuestThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // Edit quest
                    .addCase(editQuestThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(editQuestThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.message = action.payload.message;
                    })
                    .addCase(editQuestThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // Delete quest
                    .addCase(deleteQuestThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(deleteQuestThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.message = action.payload.message;
                    })
                    .addCase(deleteQuestThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })
            }
    }
)

export const { selectQuest, clearQuestMessage } = questSlice.actions
export default questSlice.reducer
