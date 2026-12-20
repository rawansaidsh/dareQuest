# DareQuest – Code Guide

A simple explanation of how the project works, for the presentation, viva and Live Code Challenge.
The code follows our teacher's examples, mostly **postITApp** (the biggest one: login, register, Redux thunks, modals, location, maps), plus **mern-docker** (CRUD + Docker), **week 14** (testing) and the weekly classwork.

---

## 1. The big picture

Every feature works the same way:

```
Screen (components/)  →  dispatch(xxxThunk)  →  features/xxxSlice.jsx (axios)  →  server/index.js route
                                                                                        ↓
Screen re-renders  ←  useSelector  ←  .addCase(...fulfilled / rejected)  ←  res.send({ message })  ←  MongoDB
```

If you can explain this loop once, you can explain every feature.

---

## 2. Server (`server/`)

### `index.js` – set up exactly like postITApp
```js
const DareQuestApp = new express()
DareQuestApp.use(express.json())
DareQuestApp.use(cors())

DareQuestApp.listen(process.env.PORT, async () => {
    await mongoose.connect(process.env.DB_URI)
})
```

### Every route has the same shape (like postITApp's `/addUser` and `/userLogin`)
```js
DareQuestApp.post("/joinQuest", async (req, res) => {
    try {
        // 1. check the data  → if wrong: res.status(400).send({ message: "..." })
        // 2. const myResult = await joinModel.findOne(...)
        // 3. save / update
        // 4. res.send({ message: "..." })
    } catch (err) {
        console.log(err)
    }
})
```

`res.status(400)` is the **only** new thing compared with the teacher's server. It marks the reply as an error, so the slice's `rejectWithValue(error.response?.data?.message)` (the teacher's own thunk code) receives the message and the screen shows it in a red `<Alert>`.

### Models (`models/`) – like postITApp's `models/user.js`
```js
const questSchema = new mongoose.Schema({ title: { type: String, required: true }, ... }, { versionKey: false })
const questModel = new mongoose.model("quests", questSchema, "quests")
```

### Business logic (all on the server – handbook requirement)
| What | Where | How to explain it |
|---|---|---|
| Distance check (LBS) | `getDistance()` + `/verifyLocation` | Haversine formula: the distance in metres between the player's real GPS position and the checkpoint. It must be 500 m or less. |
| Age check | `getAge()` + `/addUser` | You must be 13 or older to register. |
| Order of steps | `/addSubmission` | You can't send proof before your location is verified, or twice for the same quest. |
| Points, level, streak | `/approveSubmission/:id` | points + quest points, `level = Math.floor(points / 100)`, streak goes up if you were also active yesterday (`getNewStreak()`). |
| Passwords | `/addUser`, `/userLogin`, `/resetPassword` | `bcrypt.hash` and `bcrypt.compare`, like postITApp. |
| Admin only | quest + review routes | The server checks `isAdmin` in the database. |

### `seed.js`
Deletes everything in the 4 collections and inserts the starting data (5+ documents each). Run it with `npm run seed` **only when you want a fresh start**.

---

## 3. Client (`client/src/`)

### `main.jsx` and `App.jsx` – like postITApp
- `main.jsx` wraps `<App />` in `<Provider store={dareQuestStore}>`.
- `App.jsx` has `<BrowserRouter><Routes>...` and checks who is signed in, exactly like postITApp:
```jsx
const email = useSelector((state) => state.user.currentUser?.email)
<Route path="/quests" element={email ? <Quests /> : <Navigate to="/login" replace />} />
```

### Slices (`features/`) – copied pattern from postITApp's `userSlice.jsx`
```js
export const loginThunk = createAsyncThunk("userSlice/loginThunk", async (userData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post("http://localhost:5500/userLogin", userData);
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Invalid Credentials !")
    }
})

builder
    .addCase(loginThunk.pending,   (state, action) => { state.isLoading = true })
    .addCase(loginThunk.fulfilled, (state, action) => { state.currentUser = action.payload.currentUser })
    .addCase(loginThunk.rejected,  (state, action) => { state.isError = true; state.message = action.payload })
```

| Slice | Holds | Thunks / reducers |
|---|---|---|
| userSlice | signed in user | registerThunk, loginThunk, checkEmailThunk, resetPasswordThunk, getUserThunk, updateUserThunk, `logout`, `clearMessage` |
| questSlice | quests | getQuestsThunk, addQuestThunk, editQuestThunk, deleteQuestThunk, `selectQuest` (quest for the map page) |
| progressSlice | my joins + my proof | getJoinsThunk, getSubmissionsThunk, joinQuestThunk, verifyLocationThunk, addSubmissionThunk |
| adminSlice | pending proof, users, stats | getPendingThunk, getUsersThunk, getStatsThunk, approveThunk, rejectThunk |

### Screens (`components/`) – same pattern as postITApp's Login / SharePost
```jsx
const handleLogin = async (values, { resetForm }) => {
    const result = await dispatch(loginThunk(values))
    if (loginThunk.fulfilled.match(result)) {
        resetForm()
        navigate("/quests", { replace: true })
    }
}
```
Forms use **Formik + Yup**. All Yup schemas are in `validations/dareQuestValidations.jsx` (like `postITAppValidations.jsx`).

| File | Screen | Teacher file it follows |
|---|---|---|
| Landing.jsx | Home page | postITApp Home / Logo |
| Login.jsx, Register.jsx | Sign in / create account (Radio, Checkbox, Date-picker, Dropdown) | postITApp Login.jsx / Register.jsx |
| ForgotPassword.jsx, ResetPassword.jsx | Forgot / reset password | postITApp Login.jsx |
| Quests.jsx | Dashboard: stats, search, filters, cards | postITApp Posts.jsx |
| QuestDetails.jsx | Pop-up: join → verify location → upload proof | postITApp SharePost.jsx / EditPost.jsx (reactstrap `Modal`, `isOpen`/`toggle`, geolocation) |
| QuestLocation.jsx | Map (Google Maps iframe) | postITApp Posts.jsx map + w12/w13 |
| Progress.jsx | Joined quests + status | postITApp CurrentUser.jsx |
| Profile.jsx, EditProfile.jsx | Profile + edit + sign out | postITApp Header.jsx (`logout`) |
| AboutDevelopers.jsx | Required "About the Developers" page | – |
| Header, Logo, Footer, PlayerNav, CategoryIcon | Shared pieces | postITApp Header / Logo / Footer |

### Location-Based Service (QuestDetails.jsx) – same code as postITApp's `handleMap`
```js
navigator.geolocation.getCurrentPosition(
    async (position) => {
        await dispatch(verifyLocationThunk({ email, questId, lat: position.coords.latitude, lng: position.coords.longitude }))
    },
    (error) => { alert("Unable to retrieve your location. Please check location permissions.") },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
)
```
The browser gives the **real** position, and the **server** decides whether it is close enough.

---

## 4. The Admin area (from our Admin screens PDF)

The admin has **their own sign in** and **their own pages**. The player app and the admin app share the same database, so every change shows up on the other side straight away.

### How the admin signs in
- Home page → **Admin** link → `/admin-login` (`AdminLogin.jsx`).
- `adminLoginThunk` calls `POST /adminLogin`. The server only accepts users with `isAdmin: true`, and it checks the password with `bcrypt.compare` (same as `/userLogin`).
- The admin is stored in `state.admin.currentAdmin` (separate from the player in `state.user.currentUser`).
- In `App.jsx`, every admin route checks `adminEmail ? <Page /> : <Navigate to="/admin-login" replace />`, the same pattern as postITApp.
- **Sign out** (`AdminNav.jsx`) dispatches `adminLogout()`, which clears `currentAdmin`, and App.jsx sends the admin back to the sign in page.
- **The server checks too.** Every admin route looks up `adminEmail` in the database and refuses if `isAdmin` is not true. So a player can't call the admin APIs directly.

### Admin pages
| File | Page (PDF) | What it does | Routes used |
|---|---|---|---|
| AdminNav.jsx | Top bar | Dashboard · Quests · Submissions · Users · Reports · Sign out (`NavLink` highlights the open page) | – |
| AdminStats.jsx | The 4 number cards | Total users, Quests, Pending submissions, Completed quests | – |
| AdminDashboard.jsx | Admin dashboard | Stats + shortcuts | GET /stats |
| AdminQuests.jsx | Manage quests | Table, "Quest created./changes saved./deleted." banner, **Confirm deletion** reactstrap `Modal` | GET /allQuests, DELETE /deleteQuest |
| AdminQuestForm.jsx | Create quest / Edit quest | One Formik form for both. `questToEdit` in Redux decides which one | POST /addQuest, PUT /editQuest |
| AdminSubmissions.jsx | Manage submissions | Table of all submissions with status | GET /allSubmissions |
| AdminViewSubmission.jsx | View submission | Photo, details, location check, Approve / Reject or "Review complete" | GET /getSubmission/:id, PUT approve / reject |
| AdminUsers.jsx | Manage users | Players + points + Active/Inactive (click the badge to change it) | GET /allUsers, PUT /updateUserStatus |
| AdminReports.jsx | Reports & statistics | Stats + Pending / Approved / Rejected counts | GET /stats |

### How the pages pass data to each other (no URL parameters)
Like the week 4 counter slice (a normal reducer with `action.payload`):
- **Edit** → `dispatch(selectQuestToEdit(quest))` → go to `/admin/edit-quest` → the form reads `state.admin.questToEdit`.
- **View** → `dispatch(selectSubmission(id))` → go to `/admin/view-submission` → the page loads `getSubmissionThunk(id)`.

### Photos (proof upload)
- In the player's quest pop-up (`QuestDetails.jsx`), the chosen file is read with JavaScript's built-in **FileReader** (`reader.readAsDataURL(file)`). This turns the image into a long text string (`data:image/jpeg;base64,...`).
- That text is sent with the other data to `POST /addSubmission` and saved in the `photo` field of the submission.
- The admin page shows it with `<img src={submission.photo} />`.
- The server accepts up to 10 MB (`express.json({ limit: "10mb" })`), and the pop-up refuses files over 5 MB.
- The tables load submissions with `.select("-photo")` so they stay fast. Only the View page loads the photo.

### Rules the server enforces (business logic)
| Rule | Where |
|---|---|
| Only admins can create/edit/delete quests, review proof, or change account status | the `admin.isAdmin` check at the top of each admin route |
| No double points: approve only works while the status is `pending` | `/approveSubmission/:id` |
| On approval: points + quest points, level = points / 100, quests completed + 1, streak | `/approveSubmission/:id` |
| Inactive players can't sign in | `/userLogin` |
| Proof needs a real image (`data:image/...`) and a verified location | `/addSubmission` |
| Stats are counted live with `countDocuments`, so they update when anything changes | `/stats` |

### Admin and player are connected
- The admin creates/edits/deletes a quest → it's saved in `quests` → the player's Quests page loads `/allQuests` and sees it.
- The player submits proof → it's saved in `submissions` → it appears in Manage submissions.
- The admin approves → the player's points, level, streak and "Completed" status update. The admin rejects → the player sees "Proof rejected" and can submit again.

---

## 5. Tests (`*.test.jsx`) – week 14 style

Run them with `npm run test:run` (Vitest + React Testing Library, set up in `vite.config.js` and `setupTest.jsx`, like week 14).

| File | Test | What fails it |
|---|---|---|
| Login.test.jsx | 1. typed email matches the email pattern | a wrong email format |
| | 2. empty form shows "Email cant be empty!" + "Password cant be empty!" | removing the Yup `.required()` rules |
| | 3. "rawan.example.com" shows "Enter a valid email!" | removing `.email()` |
| Register.test.jsx | 1. different passwords show "Passwords do not match!" | removing `yup.ref("password")` |
| | 2. "abc" shows "Use at least 8 characters!" | changing `.min(8)` |
| | 3. Radio + Checkbox are required | removing the gender / agreeTerms rules |
| Quests.test.jsx | 1. 3 quest cards + "1,240" points shown | wrong data from Redux |
| | 2. typing "trail" leaves 1 card | a broken search filter |
| | 3. "Fitness" button leaves only 5K City Dash | a broken category filter |
| | 4. a joined quest shows "Joined" | wrong join check |

---

## 6. Docker (from `Docker_setup.txt`)
`client/dockerfile` (+ `nginx.conf`, `.dockerignore`), `server/dockerfile` (+ `.dockerignore`) and `docker-compose.yml`.
Run: `docker compose up -d --build` → client on http://localhost:4000, server on http://localhost:5500.

---

## 7. Likely examiner questions
- **Where is server-side validation?** At the top of every POST/PUT route in `server/index.js`, plus `checkQuest()`.
- **Why validate twice?** Yup gives quick feedback in the browser, but anyone can call the API directly, so the server checks again.
- **How does the 500 m check work?** `getDistance()` + the `/verifyLocation` route.
- **Where is async Redux state?** The `pending` / `fulfilled` / `rejected` cases in each slice (`isLoading` shows the `Spinner`).
- **How do points get added?** In `/approveSubmission/:id`.
- **How is the admin protected?** The admin routes in App.jsx check `currentAdmin`, and every admin API checks `isAdmin` in the database.
- **How is the photo stored?** FileReader turns it into text (base64), and it's saved in the submission's `photo` field.
- **Why `res.status(400)`?** So the teacher's `rejectWithValue(error.response?.data?.message)` gets the server's message.

## 8. Practice changes (good Live Code warm-ups)
1. Change the radius from 500 m to 300 m. Edit `distance > 500` in `/verifyLocation`, then the two "500m" texts in QuestDetails.jsx and QuestLocation.jsx.
2. Add a category "Food". Update `checkQuest()`, add an `<option>` in AdminQuestForm.jsx, add a filter button in Quests.jsx, and an icon in CategoryIcon.jsx.
3. Change the level rule to 150 points per level. Edit `Math.floor(newPoints / 100)` in `/approveSubmission`, and `% 100` in Progress.jsx.
4. Add a fifth test: the "Creative" button shows only Golden Hour Hunter (copy test 3 in Quests.test.jsx).

## 9. Notes
- **Signing in does not survive a page refresh**: the same as the teacher's postITApp, the signed in user lives only in Redux. Use the links inside the app.
- **Deploying**: the server address `http://localhost:5500` is written in each thunk (like the teacher's). For a public host, search and replace it with your live server address.
- **.env uses `DB_URI`** instead of `UID`/`PWD`/`DB`. On a Mac, `PWD` is already a system variable (the current folder), so dotenv would not read your password from `.env`.
