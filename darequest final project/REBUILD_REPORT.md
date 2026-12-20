# DareQuest – Rebuild Report

**Goal:** rewrite the internal code to follow the teacher's examples, keep the approved screen designs exactly, and meet the CSSE4103 handbook.
**Backup:** the project before this rebuild is saved separately as `DareQuest-backup-before-rebuild.zip`. No database records were touched: your Atlas data stays as it is, and the collection names (`users`, `quests`, `joins`, `submissions`) did not change.

---

## 1. What changed – summary

| Area | Before | After (teacher's way) | Teacher file |
|---|---|---|---|
| Server setup | `const app = new express()`, `mongoose.connect` outside `listen` | `const DareQuestApp = new express()`, connect inside `listen(async ...)` | postITApp/server/index.js |
| Schema folder | `schema/userSchema.js` … | `models/user.js` … with `required`, `default`, `versionKey: false` | postITApp/server/models |
| Server replies | `{ success, message }` | `{ message, currentUser }`; errors use `res.status(400).send({ message })` | postITApp `/addUser`, `/userLogin` |
| Variable names | various | `const myResult = await ...` | all teacher servers |
| Route names | `/register`, `/quests`… | `/addUser`, `/userLogin`, `/allQuests`, `/addQuest`, `/editQuest/:id`, `/deleteQuest/:id`… | postITApp `/addUser`, `/addPost`, `/editPost/:postId` |
| Client folders | `comps/`, `slice/`, `store/` | `components/`, `features/`, `store/`, `validations/`, `styles/` | postITApp/client/src |
| Thunks | `const loadQuests = ...` + catch returning an object | `export const getQuestsThunk = createAsyncThunk("questSlice/...", async (_, { rejectWithValue }) => ...)` | postITApp postSlice.jsx |
| Slice state | `status`, `isError`, `message` | `isLoading`, `isError`, `isSuccess`, `message` + chained `.addCase(...)` | postITApp userSlice.jsx |
| After a thunk | `dispatch(...).then(result.payload.success)` | `const result = await dispatch(...); if (xThunk.fulfilled.match(result))` | postITApp Login.jsx, EditPost.jsx |
| Yup schemas | inside each component | all in `validations/dareQuestValidations.jsx` | postITAppValidations.jsx |
| Router | `BrowserRouter` in main.jsx, helper functions | `BrowserRouter` in App.jsx, `email ? <X/> : <Navigate .../>` | postITApp App.jsx |
| Icons | hand-written `Icon.jsx` | `react-icons` (Lucide set, same shapes as Figma) | postITApp (react-icons) |
| Modal | custom overlay `div` | reactstrap `Modal` with `isOpen` / `toggle` props | SharePost.jsx, EditPost.jsx |
| Geolocation | `navigator.geolocation` | same, with the teacher's error callback + options | SharePost.jsx `handleMap` |
| Map page URL | `/quest-location/:questId` + `useParams` | `/quest-location` (matches Figma) + `selectQuest` reducer | w4 counterSlice (sync reducer with payload) |
| Forgot → reset | email passed with `navigate(..., { state })` | email stored in Redux (`resetEmail`) | postITApp slices |
| Stay signed in on refresh | `localStorage` | removed – same as postITApp | postITApp |
| Shared helpers | named exports (`getInitials`, `getRank`) | written inside each component; `CategoryIcon` is a small component with props | postITApp components |
| Tests | none | 10 Vitest tests in 3 files | w14 Login.test.jsx, Counter.test.jsx |
| Docker | none | dockerfiles, nginx.conf, .dockerignore, docker-compose.yml | Docker_setup.txt |
| React version | 18 | 19 (like the teacher) | postITApp package.json |

## 2. Files

**Rewritten:** every file in `server/` and `client/src/`.
**New:** `server/models/*.js`, `client/src/features/*`, `client/src/validations/dareQuestValidations.jsx`, `client/src/components/Logo.jsx`, `CategoryIcon.jsx`, `*.test.jsx`, `client/src/setupTest.jsx`, all Docker files, `REBUILD_REPORT.md`.
**Removed:** `client/src/comps/Icon.jsx`, `client/src/slice/api.jsx`, the old `schema/` folder.
**Kept the same:** the stylesheet (moved to `styles/dareQuestStyles.css`, with 2 small additions for reactstrap `Modal`/`Alert`), the hero image (now `assets/matrah.png`), and `seed.js` data.

## 3. Examples – our code next to the teacher's

**Thunk** – teacher (postITApp `userSlice.jsx`):
```js
export const loginThunk = createAsyncThunk("userSlice/loginThunk", async (userData, { rejectWithValue }) => {
    try { const myResult = await axios.post("http://localhost:3000/userLogin", userData); return (myResult.data) }
    catch (error) { return rejectWithValue(error.response?.data?.message || "Invalid Credentials") }
})
```
ours (`features/userSlice.jsx`): the same, with port 5500.

**Login route** – teacher: `findOne` → `bcrypt.compare` → `res.send({ currentUser: myResult, message: "Login Success !" })`.
Ours: the same, plus `.select("-password")` so the password hash never leaves the server.

**Modal** – teacher: `export default function SharePost({ isOpen, toggle }) { ... <Modal isOpen={isOpen} toggle={toggle} centered> ...`
Ours: `export default function QuestDetails({ isOpen, toggle, quest }) { ... <Modal isOpen={isOpen} toggle={handleClose} centered ...>`

**Test** – teacher (w14): `render(<Provider store={myStore}><BrowserRouter><Login /></BrowserRouter></Provider>)` with a store of simple reducers.
Ours: the same in Login.test.jsx, Register.test.jsx and Quests.test.jsx.

## 4. Techniques needed but not in the teacher's examples

| Technique | Why it was needed | Simplest choice used |
|---|---|---|
| `res.status(400)` / `res.status(500)` | So the teacher's `rejectWithValue(error.response?.data?.message)` receives the server's validation message | one method call before `.send` |
| `.select("-password")` | Don't send password hashes to the browser | the teacher used `$project` to hide the password in aggregate |
| `countDocuments`, `updateMany`, `$gte`, `$in` | Admin statistics, keeping joins linked after an email change | plain Mongoose functions |
| Haversine formula (`Math.sin`, `Math.cos`…) | Distance for the Location-Based Service | one small function |
| `seed.js` | The handbook needs 5+ documents per collection | the same `create`/`deleteMany` the teacher uses in routes |
| `NavLink` | Highlights the current page in the nav bar (Figma) | part of react-router-dom |
| `react-icons/lu` (Lucide set) | The Figma uses Lucide icons; the teacher uses `react-icons/fa` from the same package | same package, different set |
| An inline SVG in Logo.jsx | Keeps the exact Figma bolt shape | 3 lines of markup |
| `findByText`, `getByRole`, `getAllByTestId` | Waiting for Formik's error messages, counting cards | from the same Testing Library the teacher uses |
| `window.confirm`, `setTimeout`, `toLocaleString`, `.filter` / `.find` | Delete confirmation, reset redirect, "1,240", search | plain JavaScript |
| `DB_URI` in .env | `PWD` is a built-in variable on Mac, so the teacher's `UID`/`PWD`/`DB` pattern would not read the password | one connection-string variable |

## 5. Testing results
- **Visual check:** all 15 screens were captured before and after the rebuild (same data, 1280×900, full page) and compared pixel by pixel. 14 screens differ by **0.00–0.01 %** (anti-aliasing only). The About page is longer only because new references (Vitest, Docker, react-icons) were added.
- **End-to-end:** 25 / 25 checks passed in a real browser. They cover register (confirm password, location pin), sign in, the dashboard, search, filters, join, the 500 m location check, proof upload, the map page, progress, edit profile, sign out, forgot/reset password (the old password is rejected and the new one works), and admin create/edit/delete quest, approve (points added) and reject. There were no page errors.
- **Server validation:** 9 / 9 bad requests sent straight to the API were rejected with status 400: age, password mismatch, duplicate email, non-admin, points range, unverified proof, file type, too far away, joining twice.
- **Automated tests:** `npm run test:run` → **10 / 10 passed** (3 files).
- **Docker:** `npm ci` + `npm run build` (the steps inside the dockerfiles) work from a clean copy. `docker compose up` itself could not be run in this environment, so try it on your machine before Week 15.

## 6. AI assistance (for your report, Section 4)
Claude (Anthropic) was used to convert the Figma screens into React components, to restructure the project to follow the class examples, to write the Vitest tests and Docker files, and to explain the code. Each member must write their **own** row: which modules they own, how they used Claude, and a realistic percentage. They also need to be able to explain and change that code live.


---

# Addendum – Admin area (from the Admin screens PDF)

**Backup:** the project before this change is in `DareQuest-backup-before-admin.zip`.

**Added:** `AdminLogin`, `AdminNav`, `AdminStats`, `AdminDashboard`, `AdminQuests` (with a reactstrap `Modal` for confirming deletes), `AdminQuestForm`, `AdminSubmissions`, `AdminViewSubmission`, `AdminUsers`, `AdminReports`. Also new server routes: `/adminLogin`, `/updateUserStatus/:id`, `/allSubmissions`, `/getSubmission/:id`, and a new `/stats`.
**Removed:** the old one-page `Admin.jsx` and `QuestForm.jsx`, and the Admin link in the player bar (the PDF has none).
**Changed:** a new **Admin** link on the landing bar; `isActive` on users; `photo` on submissions; real photo upload in the quest pop-up; the seed adds an admin account (`admin@darequest.example` / `admin12345`), Rawan becomes a normal player, and Aisha is inactive.

**Things I decided (tell me if you want them changed)**
1. The PDF quest form has no GPS fields, but the 500 m check needs them, so there's one small **Latitude · Longitude · Use my location** row under Location.
2. **Manage users** shows a **Points** column (for "view player progress"). Clicking the Active/Inactive badge changes it, and inactive players can't sign in.
3. The PDF's "Prototype: click a field…" notes and the "Fill sample / Reset sample" buttons are Figma prototype helpers, so they were left out.
4. The PDF's player **Profile** page (page 14) has a different layout from your current Profile page. I kept your current one because you asked not to change player screens. Tell me if you want the PDF version.

**Techniques not in the teacher's examples:** `FileReader` (built-in JavaScript, to turn the photo into text) and `express.json({ limit: "10mb" })`, so photos fit in a request.

**Testing:** 34 / 34 admin ↔ player checks passed in a real browser:
- **Access:** admin pages are blocked until you sign in; players can't use the admin sign in.
- **Quests:** create, edit, and delete with confirmation, each showing the right banner.
- **Player side:** the player sees the changes, verifies their location, and uploads a real photo.
- **Review:** the admin sees the photo and the location check, and approves. The points are added once only, and the player's progress updates. A rejected submission shows "Proof rejected" to the player.
- **Users and reports:** deactivating a player blocks their sign in; the reports update; sign out works.

Direct API checks: a non-admin can't approve or change a status, approving twice is refused, and proof without a photo is refused. Unit tests: 10 / 10. Player screens are unchanged apart from the Admin links.

**AI declaration note:** your PDF's About page says Claude was used to "explain the code". Claude also generated most of the code, so the in-app text now says that. Please keep your report's AI declaration just as accurate, because examiners compare it with the Live Code Challenge.
