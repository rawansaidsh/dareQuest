import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const registerThunk = createAsyncThunk("userSlice/registerThunk", async (userData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post("https://darequest-server.onrender.com/addUser", userData);
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Registration Error !")
    }
})

export const loginThunk = createAsyncThunk("userSlice/loginThunk", async (userData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post("https://darequest-server.onrender.com/userLogin", userData);
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Invalid Credentials !")
    }
})

export const checkEmailThunk = createAsyncThunk("userSlice/checkEmailThunk", async (email, { rejectWithValue }) => {
    try {
        const myResult = await axios.get("https://darequest-server.onrender.com/checkEmail/" + email);
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const resetPasswordThunk = createAsyncThunk("userSlice/resetPasswordThunk", async ({ email, passwordData }, { rejectWithValue }) => {
    try {
        const myResult = await axios.put("https://darequest-server.onrender.com/resetPassword/" + email, passwordData);
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const getUserThunk = createAsyncThunk("userSlice/getUserThunk", async (userId, { rejectWithValue }) => {
    try {
        const myResult = await axios.get("https://darequest-server.onrender.com/getUser/" + userId);
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const updateUserThunk = createAsyncThunk("userSlice/updateUserThunk", async ({ userId, userData }, { rejectWithValue }) => {
    try {
        const myResult = await axios.put("https://darequest-server.onrender.com/updateUser/" + userId, userData);
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

const initialState = {
    currentUser: {}, // current user details from the users collection
    resetEmail: null, // email used on the forgot password page
    message: null, // message or server response message if any
    isLoading: false,
    isError: false,
    isSuccess: false
}

const userSlice = createSlice(
    {
        name: "userSlice",
        initialState,
        reducers: {
            logout: (state) => {
                state.currentUser = {}
                state.message = null
                state.isLoading = false
                state.isError = false
                state.isSuccess = false
            },
            clearMessage: (state) => {
                state.message = null
                state.isError = false
                state.isSuccess = false
            }
        },
        extraReducers:
            (builder) => {
                builder
                    // Register (the new user is signed in straight away)
                    .addCase(registerThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(registerThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.currentUser = action.payload.currentUser;
                        state.message = action.payload.message;
                    })
                    .addCase(registerThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // Login
                    .addCase(loginThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(loginThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.currentUser = action.payload.currentUser;
                        state.message = action.payload.message;
                    })
                    .addCase(loginThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // Forgot password - check email
                    .addCase(checkEmailThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(checkEmailThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.resetEmail = action.payload.email;
                        state.message = null;
                    })
                    .addCase(checkEmailThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // Reset password
                    .addCase(resetPasswordThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(resetPasswordThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.message = action.payload.message;
                    })
                    .addCase(resetPasswordThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // Reload the user (latest points)
                    .addCase(getUserThunk.fulfilled, (state, action) => {
                        state.currentUser = action.payload.currentUser;
                    })

                    // Update profile
                    .addCase(updateUserThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(updateUserThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.currentUser = action.payload.currentUser;
                        state.message = action.payload.message;
                    })
                    .addCase(updateUserThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })
            }
    }
)

export const { logout, clearMessage } = userSlice.actions
export default userSlice.reducer
