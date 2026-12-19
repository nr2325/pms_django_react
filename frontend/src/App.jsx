import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { AuthProvider } from "@/context/AuthContext"
import ProtectedRoute from "@/components/ProtectedRoute"
import AppLayout from "@/components/AppLayout"
import Login from "@/pages/Login"
import Dashboard from "@/pages/Dashboard"
import Placeholder from "@/pages/Placeholder"
import Projects from "@/pages/Projects"

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="projects" element={<Projects />} />
              <Route path="tasks" element={<Placeholder title="Tasks" />} />
              <Route path="team" element={<Placeholder title="Team" />} />
              <Route
                path="reports"
                element={<Placeholder title="Reports" />}
              />
              <Route
                path="settings"
                element={<Placeholder title="Settings" />}
              />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
