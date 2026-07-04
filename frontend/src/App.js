import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { VoterProvider, useVoter } from "./context/VoterContext";
import Landing from "./pages/Landing";
import AadhaarVerify from "./pages/AadhaarVerify";
import Fingerprint from "./pages/Fingerprint";
import Voting from "./pages/Voting";
import VoteSuccess from "./pages/VoteSuccess";
import Results from "./pages/Results";
import Explorer from "./pages/Explorer";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminCandidates from "./pages/admin/AdminCandidates";
import AdminBlockchain from "./pages/admin/AdminBlockchain";

const RequireAdmin = ({ children }) => {
  const { admin } = useVoter();
  if (!admin) return <Navigate to="/admin" replace />;
  return children;
};

function App() {
  return (
    <div className="App grain">
      <VoterProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            theme="dark"
            toastOptions={{
              style: {
                background: "rgba(20,22,32,0.85)",
                border: "1px solid rgba(255,255,255,0.1)",
                backdropFilter: "blur(14px)",
                color: "#fff",
              },
            }}
          />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/verify" element={<AadhaarVerify />} />
            <Route path="/fingerprint" element={<Fingerprint />} />
            <Route path="/vote" element={<Voting />} />
            <Route path="/vote-success" element={<VoteSuccess />} />
            <Route path="/results" element={<Results />} />
            <Route path="/explorer" element={<Explorer />} />
            <Route path="/admin" element={<AdminLogin />} />
            <Route
              path="/admin/dashboard"
              element={
                <RequireAdmin>
                  <AdminDashboard />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/candidates"
              element={
                <RequireAdmin>
                  <AdminCandidates />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/blockchain"
              element={
                <RequireAdmin>
                  <AdminBlockchain />
                </RequireAdmin>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </VoterProvider>
    </div>
  );
}

export default App;
