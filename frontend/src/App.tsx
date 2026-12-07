import EmployeeWorkspacePage from "./pages/EmployeeWorkspacePage";

import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { LandingPage } from "./pages/LandingPage";
import { CitizenDashboardPage } from "./pages/CitizenDashboardPage";
import AuthPage from "./pages/AuthPage";
import { useAuth } from "./context/AuthContext";

function LoginRoute() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <AuthPage />;
  }

  return (
    <Navigate
      to={user.role === "citizen" ? "/dashboard" : "/government"}
      replace
    />
  );
}

function CitizenRoute() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to="/" replace />;
  }

  if (user.role !== "citizen") {
    return <Navigate to="/government" replace />;
  }

  return <CitizenDashboardPage />;
}

function GovernmentRoute() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to="/" replace />;
  }

  if (user.role === "citizen") {
    return <Navigate to="/dashboard" replace />;
  }

  if (user.role !== "official") {
    return <Navigate to="/" replace />;
  }

  return <CitizenDashboardPage key="government-live" />;
}
export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route path="/demo-employee" element={<EmployeeWorkspacePage />} />
          <Route
            path="/demo-government"
            element={
              <div>
                <div className="bg-slate-950 text-white px-6 py-4 border-b border-cyan-500">
                  <h2 className="text-xl font-bold">
                    Government Portal
                  </h2>
                  <p className="text-sm text-cyan-300">
                    Demonstration Mode - Sample Data Only
                  </p>
                </div>
                <CitizenDashboardPage key="government-demo" demo />
              </div>
            }
          />
          <Route path="/demo" element={<CitizenDashboardPage key="demo" demo />} />
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginRoute />} />
          <Route path="/dashboard" element={<CitizenRoute />} />
          <Route path="/government" element={<GovernmentRoute />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;






