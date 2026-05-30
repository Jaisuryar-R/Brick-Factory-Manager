import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./hooks/useAuth";
import { ToastProvider } from "./components/Toast";
import PinLockShield from "./components/PinLockShield";
import Layout from "./components/Layout";

// Pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Cycles from "./pages/Cycles";
import Families from "./pages/Families";
import DailyEntry from "./pages/DailyEntry";
import Advances from "./pages/Advances";
import Reports from "./pages/Reports";
import FamilyLedger from "./pages/FamilyLedger";
import Settings from "./pages/Settings";

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] bg-slate-50 dark:bg-slate-900">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-slate-500 font-bold">Loading factory details...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function AppContent() {
  const { user } = useAuth();
  
  return (
    <PinLockShield>
      <Layout>
        <Routes>
          {/* Auth Route */}
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" replace />} />
          
          {/* Main App Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          
          <Route path="/cycles" element={
            <ProtectedRoute>
              <Cycles />
            </ProtectedRoute>
          } />
          
          <Route path="/families" element={
            <ProtectedRoute>
              <Families />
            </ProtectedRoute>
          } />
          
          <Route path="/entry" element={
            <ProtectedRoute>
              <DailyEntry />
            </ProtectedRoute>
          } />
          
          <Route path="/advances" element={
            <ProtectedRoute>
              <Advances />
            </ProtectedRoute>
          } />
          
          <Route path="/reports" element={
            <ProtectedRoute>
              <Reports />
            </ProtectedRoute>
          } />
          
          <Route path="/family/:familyId" element={
            <ProtectedRoute>
              <FamilyLedger />
            </ProtectedRoute>
          } />
          
          <Route path="/settings" element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          } />
          
          {/* Redirection fallback */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Layout>
    </PinLockShield>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
