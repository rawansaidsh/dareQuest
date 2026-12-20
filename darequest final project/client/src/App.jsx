import "bootstrap/dist/css/bootstrap.css"
import "./styles/dareQuestStyles.css"
import { useSelector } from "react-redux"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import Landing from "./components/Landing"
import Login from "./components/Login"
import Register from "./components/Register"
import ForgotPassword from "./components/ForgotPassword"
import ResetPassword from "./components/ResetPassword"
import Quests from "./components/Quests"
import QuestLocation from "./components/QuestLocation"
import Progress from "./components/Progress"
import Profile from "./components/Profile"
import EditProfile from "./components/EditProfile"
import AdminLogin from "./components/AdminLogin"
import AdminDashboard from "./components/AdminDashboard"
import AdminQuests from "./components/AdminQuests"
import AdminQuestForm from "./components/AdminQuestForm"
import AdminSubmissions from "./components/AdminSubmissions"
import AdminViewSubmission from "./components/AdminViewSubmission"
import AdminUsers from "./components/AdminUsers"
import AdminReports from "./components/AdminReports"
import AboutDevelopers from "./components/AboutDevelopers"


function App() {
  const email = useSelector((state) => state.user.currentUser?.email)
  const adminEmail = useSelector((state) => state.admin.currentAdmin?.email)

  return (
    <>
      <BrowserRouter>
        <Routes>
          {/* Pages for everyone */}
          <Route path="/" element={<Landing />} />
          <Route path="/about" element={<AboutDevelopers />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Signed in users go straight to their quests */}
          <Route
            path="/login"
            element={email ? <Navigate to="/quests" replace /> : <Login />}
          />
          <Route
            path="/register"
            element={email ? <Navigate to="/quests" replace /> : <Register />}
          />

          {/* Pages that need a signed in user */}
          <Route
            path="/quests"
            element={email ? <Quests /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/quest-location"
            element={email ? <QuestLocation /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/progress"
            element={email ? <Progress /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/profile"
            element={email ? <Profile /> : <Navigate to="/" replace />}
          />
          <Route
            path="/edit-profile"
            element={email ? <EditProfile /> : <Navigate to="/login" replace />}
          />

          {/* Admin sign in - a signed in admin goes straight to the dashboard */}
          <Route
            path="/admin-login"
            element={adminEmail ? <Navigate to="/admin" replace /> : <AdminLogin />}
          />

          {/* Admin pages - only for a signed in admin */}
          <Route
            path="/admin"
            element={adminEmail ? <AdminDashboard /> : <Navigate to="/admin-login" replace />}
          />
          <Route
            path="/admin/quests"
            element={adminEmail ? <AdminQuests /> : <Navigate to="/admin-login" replace />}
          />
          <Route
            path="/admin/create-quest"
            element={adminEmail ? <AdminQuestForm /> : <Navigate to="/admin-login" replace />}
          />
          <Route
            path="/admin/edit-quest"
            element={adminEmail ? <AdminQuestForm /> : <Navigate to="/admin-login" replace />}
          />
          <Route
            path="/admin/submissions"
            element={adminEmail ? <AdminSubmissions /> : <Navigate to="/admin-login" replace />}
          />
          <Route
            path="/admin/view-submission"
            element={adminEmail ? <AdminViewSubmission /> : <Navigate to="/admin-login" replace />}
          />
          <Route
            path="/admin/users"
            element={adminEmail ? <AdminUsers /> : <Navigate to="/admin-login" replace />}
          />
          <Route
            path="/admin/reports"
            element={adminEmail ? <AdminReports /> : <Navigate to="/admin-login" replace />}
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
