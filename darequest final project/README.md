# DareQuest

A MERN web app for exploring Muscat through real-world challenges. Players join quests, verify their **real GPS location** at the checkpoint, upload proof, and earn points, levels and streaks once an admin approves it.

CSSE4103 Full Stack Web Development · Fall 2026

## Tech stack
| Part | Tools |
|---|---|
| Frontend | React (Vite), Redux Toolkit, React Router, Formik + Yup, Bootstrap + Reactstrap, React Icons, Axios |
| Backend | Node.js, Express, Mongoose, bcrypt, dotenv, cors |
| Database | MongoDB Atlas |
| Location | Browser Geolocation API + Google Maps embed |
| Testing | Vitest + React Testing Library + jsdom |
| Deployment | Docker (nginx for the client) + docker-compose |

## Folder structure
```
darequest/
├── docker-compose.yml
├── server/
│   ├── index.js          all API routes, validation and business logic
│   ├── seed.js           fills the database with starting data
│   ├── models/           user.js, quest.js, join.js, submission.js
│   ├── .env              PORT and DB_URI (not committed - see .env.example)
│   └── dockerfile, .dockerignore
└── client/
    ├── dockerfile, nginx.conf, .dockerignore
    └── src/
        ├── main.jsx, App.jsx        Provider + all routes
        ├── components/              one file per screen (+ *.test.jsx)
        ├── features/                userSlice, questSlice, progressSlice, adminSlice
        ├── store/dareQuestStore.jsx
        ├── validations/dareQuestValidations.jsx
        ├── styles/dareQuestStyles.css
        └── assets/matrah.png
```

## How to run (development)
**Server**
```bash
cd server
npm install
# .env  ->  PORT = 5500
#           DB_URI = mongodb+srv://<user>:<password>@<cluster>.mongodb.net/darequest
npm run seed     # ONLY the first time - it deletes and refills the 4 collections
npm run dev
```
**Client** (second terminal)
```bash
cd client
npm install
npm run dev          # http://localhost:5173
npm run test:run     # runs the 10 automated tests
```

**Demo accounts**
- Admin (sign in at **Admin** on the home page → `/admin-login`): `admin@darequest.example` / `admin12345`
- Players (password `password123`): `rawan@example.com`, `ahmed@example.com`, `maha@example.com`, `salim@example.com`. `aisha@example.com` is **Inactive**, so she can't sign in until the admin activates her.

## How to run with Docker
```bash
docker compose up -d --build
```
Client: http://localhost:4000 · Server: http://localhost:5500

## Collections (handbook: 3 collections, 5+ documents, Text/Number/Boolean/Date)
| Collection | Docs | Text | Number | Boolean | Date |
|---|---|---|---|---|---|
| quests | 5 | title, category, checkpoint | points, locLat, locLng | isActive | createdAt |
| joins | 6 | userEmail | questId, distance | isVerified | joinedAt, verifiedAt |
| submissions | 5 | userName, fileName, status, photo | questId, pointsAwarded | isApproved | submittedAt |
| users *(login - not counted)* | 6 | fullName, email, gender | totalPoints, level, streak | isAdmin, isActive, agreeTerms | dateOfBirth |

## API routes
| Method | Route | What it does |
|---|---|---|
| POST | /addUser | Register (validates, hashes password, age 13+), signs the user in |
| POST | /userLogin | Player login (inactive accounts are refused) |
| POST | /adminLogin | Admin login (only `isAdmin` users) |
| GET | /checkEmail/:email | Forgot password step 1 |
| PUT | /resetPassword/:email | Forgot password step 2 |
| GET | /getUser/:id | Reload the user (latest points) |
| PUT | /updateUser/:id | Edit profile |
| GET | /allUsers | All players (admin) |
| PUT | /updateUserStatus/:id | Make a player Active / Inactive (admin) |
| GET | /allQuests | Active quests |
| POST | /addQuest | Create quest (admin) |
| PUT | /editQuest/:questId | Edit quest (admin) |
| DELETE | /deleteQuest/:questId/:adminEmail | Delete quest (admin) |
| GET | /getJoins/:email | Quests a player joined |
| POST | /joinQuest | Join a quest |
| PUT | /verifyLocation | **Location-Based Service** - distance to checkpoint must be 500 m or less |
| GET | /getSubmissions/:email | A player's proof |
| POST | /addSubmission | Submit proof (location must be verified first) |
| GET | /allSubmissions | All submissions for the admin table |
| GET | /getSubmission/:id | One submission + photo + location check (admin) |
| PUT | /approveSubmission/:id | Approve: adds points, level, streak (admin) |
| PUT | /rejectSubmission/:id | Reject (admin) |
| GET | /stats | Admin dashboard and report numbers (live from the database) |

## Required UI controls
| Control | Where |
|---|---|
| TextBox | Every form |
| Button | Everywhere |
| Dropdown | Location (Register), Category (admin Create / Edit quest) |
| Radio | Gender (Register) |
| Checkbox | "I agree to the terms" (Register) |
| Date-picker | Date of birth (Register) |
| Navigation bar + search | Top navigation bar + quest search on the Quests page |
