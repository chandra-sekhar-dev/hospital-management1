import { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "@/pages/LandingPage";
import LoginPage from "@/pages/LoginPage";
import AdminDashboard from "@/pages/AdminDashboard";
import DoctorDashboard from "@/pages/DoctorDashboard";
import ReceptionistDashboard from "@/pages/ReceptionistDashboard";
import LabTechnicianDashboard from "@/pages/LabTechnicianDashboard";
import { Toaster } from "@/components/ui/sonner";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const PrivateRoute = ({ children, allowedRoles }) => {
    if (loading) return <div>Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      return <Navigate to="/" />;
    }
    return children;
  };

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={user ? <Navigate to={`/${user.role}`} /> : <LandingPage />} />
          <Route path="/login" element={<LoginPage setUser={setUser} />} />
          <Route
            path="/admin"
            element={
              <PrivateRoute allowedRoles={['admin']}>
                <AdminDashboard user={user} setUser={setUser} />
              </PrivateRoute>
            }
          />
          <Route
            path="/doctor"
            element={
              <PrivateRoute allowedRoles={['doctor']}>
                <DoctorDashboard user={user} setUser={setUser} />
              </PrivateRoute>
            }
          />
          <Route
            path="/receptionist"
            element={
              <PrivateRoute allowedRoles={['receptionist']}>
                <ReceptionistDashboard user={user} setUser={setUser} />
              </PrivateRoute>
            }
          />
          <Route
            path="/lab_technician"
            element={
              <PrivateRoute allowedRoles={['lab_technician']}>
                <LabTechnicianDashboard user={user} setUser={setUser} />
              </PrivateRoute>
            }
          />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </div>
  );
}

export default App;