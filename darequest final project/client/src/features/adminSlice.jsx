import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios"

export const adminLoginThunk = createAsyncThunk("adminSlice/adminLoginThunk", async (adminData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post("https://darequest-server.onrender.com/adminLogin", adminData)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Invalid Credentials !")
    }
})

export const getStatsThunk = createAsyncThunk("adminSlice/getStatsThunk", async (_, { rejectWithValue }) => {
    try {
        const myResult = await axios.get("https://darequest-server.onrender.com/stats")
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const getUsersThunk = createAsyncThunk("adminSlice/getUsersThunk", async (_, { rejectWithValue }) => {
    try {
        const myResult = await axios.get("https://darequest-server.onrender.com/allUsers")
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const updateUserStatusThunk = createAsyncThunk("adminSlice/updateUserStatusThunk", async ({ userId, statusData }, { rejectWithValue }) => {
    try {
        const myResult = await axios.put("https://darequest-server.onrender.com/updateUserStatus/" + userId, statusData)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const getAllSubmissionsThunk = createAsyncThunk("adminSlice/getAllSubmissionsThunk", async (_, { rejectWithValue }) => {
    try {
        const myResult = await axios.get("https://darequest-server.onrender.com/allSubmissions")
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const getSubmissionThunk = createAsyncThunk("adminSlice/getSubmissionThunk", async (submissionId, { rejectWithValue }) => {
    try {
        const myResult = await axios.get("https://darequest-server.onrender.com/getSubmission/" + submissionId)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const approveThunk = createAsyncThunk("adminSlice/approveThunk", async ({ submissionId, adminEmail }, { rejectWithValue }) => {
    try {
        const myResult = await axios.put("https://darequest-server.onrender.com/approveSubmission/" + submissionId, { adminEmail: adminEmail })
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const rejectThunk = createAsyncThunk("adminSlice/rejectThunk", async ({ submissionId, adminEmail }, { rejectWithValue }) => {
    try {
        const myResult = await axios.put("https://darequest-server.onrender.com/rejectSubmission/" + submissionId, { adminEmail: adminEmail })
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

const initialState = {
    currentAdmin: {}, // the signed in admin
    stats: {
        totalUsers: 0,
        quests: 0,
        pending: 0,
        completed: 0,
        approved: 0,
        rejected: 0
    },
    users: [], // all players
    submissions: [], // all submissions (table)
    selectedSubmissionId: null, // submission opened with "View"
    submissionDetails: null, // { submission, join, quest } for the "View submission" page
    questToEdit: null, // quest opened with "Edit"
    message: null,
    isLoading: false,
    isError: false,
    isSuccess: false
}

const adminSlice = createSlice(
    {
        name: "adminSlice",
        initialState,
        reducers: {
            adminLogout: (state) => {
                state.currentAdmin = {}
                state.message = null
                state.isError = false
                state.isSuccess = false
            },
            selectSubmission: (state, action) => {
                state.selectedSubmissionId = action.payload
                state.submissionDetails = null
            },
            selectQuestToEdit: (state, action) => {
                state.questToEdit = action.payload
            },
            clearAdminMessage: (state) => {
                state.message = null
                state.isError = false
                state.isSuccess = false
            }
        },
        extraReducers:
            (builder) => {
                builder
                    // Admin login
                    .addCase(adminLoginThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(adminLoginThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.currentAdmin = action.payload.currentAdmin;
                        state.message = null;
                    })
                    .addCase(adminLoginThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // Data for the admin pages
                    .addCase(getStatsThunk.fulfilled, (state, action) => {
                        state.stats = action.payload.stats;
                    })
                    .addCase(getUsersThunk.fulfilled, (state, action) => {
                        state.users = action.payload.allUsers;
                    })
                    .addCase(getAllSubmissionsThunk.fulfilled, (state, action) => {
                        state.submissions = action.payload.allSubmissions;
                    })
                    .addCase(getSubmissionThunk.pending, (state, action) => {
                        state.isLoading = true;
                    })
                    .addCase(getSubmissionThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.submissionDetails = action.payload;
                    })
                    .addCase(getSubmissionThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // Account status
                    .addCase(updateUserStatusThunk.rejected, (state, action) => {
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // Approve / reject
                    .addCase(approveThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(approveThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.message = action.payload.message;
                    })
                    .addCase(approveThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })
                    .addCase(rejectThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(rejectThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.message = action.payload.message;
                    })
                    .addCase(rejectThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })
            }
    }
)

export const { adminLogout, selectSubmission, selectQuestToEdit, clearAdminMessage } = adminSlice.actions
export default adminSlice.reducer
