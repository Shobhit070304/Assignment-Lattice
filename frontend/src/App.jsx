import React, { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ToastBanner } from './components/ui/Toast';
import { LandingPage } from './pages/LandingPage';
import { DoctorsPage } from './pages/DoctorsPage';
import { AuthPage } from './pages/AuthPage';
import { PatientDashboard } from './pages/PatientDashboard';
import { DoctorDashboard } from './pages/DoctorDashboard';

function DashboardRouter({ notify }) {
  const { user } = useAuth();
  if (user?.role === 'DOCTOR') {
    return <DoctorDashboard notify={notify} />;
  }
  return <PatientDashboard notify={notify} />;
}

export default function App() {
  const [toast, setToast] = useState(null);

  function notify(message, type = 'success') {
    setToast({ message, type });
    setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current));
    }, 4500);
  }

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-[#FFFBF2]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/doctors" element={<DoctorsPage notify={notify} />} />
              <Route path="/auth" element={<AuthPage notify={notify} />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardRouter notify={notify} />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <footer className="border-t-2 border-[#1A1A1A] bg-[#FFF6E8] py-6 mt-12">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-bold text-[#4A4A4A]">
              <span>CarePin Clinic Management</span>
              <span>Consent-first medical workflow</span>
            </div>
          </footer>
          <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
