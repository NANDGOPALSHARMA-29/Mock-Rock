import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import AuthPage from "./components/AuthPage";
import InterviewDashboard from "./InterviewDashboard";
import LandingPage from "./landing/LandingPage";
import { API_BASE_URL } from "./config";

const AUTH_URL = `${API_BASE_URL}/api/auth`;

function ProtectedDashboard({ user, sessionChecked, onLogout }) {
  const location = useLocation();
  if (!sessionChecked) return <main className="session-loading"><p>Loading your session...</p></main>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <InterviewDashboard user={user} onLogout={onLogout} />;
}

function AuthRoute({ mode, user, onAuthenticated }) {
  const navigate = useNavigate();
  if (user) return <Navigate to="/dashboard" replace />;
  return <AuthPage mode={mode} onAuthenticated={(nextUser) => {
    onAuthenticated(nextUser);
    navigate("/dashboard", { replace: true });
  }} />;
}

function App() {
  const [user, setUser] = useState(null);
  const [sessionChecked, setSessionChecked] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`${AUTH_URL}/me`, { credentials: "include" })
      .then(async (response) => response.ok ? response.json() : null)
      .then((data) => { if (active && data?.user) setUser(data.user); })
      .catch((error) => console.error("Session check failed:", error.message))
      .finally(() => { if (active) setSessionChecked(true); });
    return () => { active = false; };
  }, []);

  const handleLogout = async () => {
    try {
      await fetch(`${AUTH_URL}/logout`, { method: "POST", credentials: "include" });
    } catch (error) {
      console.error("Logout request failed:", error.message);
    } finally {
      setUser(null);
      window.location.assign("/");
    }
  };

  return (
    <Routes>
      <Route path="/" element={<LandingPage user={user} />} />
      <Route path="/login" element={<AuthRoute mode="login" user={user} onAuthenticated={setUser} />} />
      <Route path="/signup" element={<AuthRoute mode="register" user={user} onAuthenticated={setUser} />} />
      <Route path="/dashboard" element={<ProtectedDashboard user={user} sessionChecked={sessionChecked} onLogout={handleLogout} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
