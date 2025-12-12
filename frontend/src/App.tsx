import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "./components/ui/sonner";
import { ThemeProvider } from "./contexts/ThemeContext";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import Dashboard from "./pages/Dashboard";
import UploadPage from "./pages/UploadPage";
import PreviewPage from "./pages/PreviewPage";
import AnalysisPage from "./pages/AnalysisPage";
import ResultPage from "./pages/ResultPage";
import ProjectsPage from "./pages/ProjectsPage";
import ProjectDetailPage from "./pages/ProjectDetailPage";
import TemplatesPage from "./pages/TemplatesPage";
import TutorialPage from "./pages/TutorialPage";
import NotFoundPage from "./pages/NotFoundPage";

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Toaster position="top-center" richColors />
        <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/preview" element={<PreviewPage />} />
        <Route path="/analysis" element={<AnalysisPage />} />
        <Route path="/result/:id" element={<ResultPage />} />
        <Route path="/result" element={<ResultPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/project/:id" element={<ProjectDetailPage />} />
        <Route path="/templates" element={<TemplatesPage />} />
        <Route path="/tutorial" element={<TutorialPage />} />
        
        {/* Handle .html extensions by redirecting to clean URLs */}
        <Route path="/preview_page.html" element={<Navigate to="/preview" replace />} />
        <Route path="/login.html" element={<Navigate to="/login" replace />} />
        <Route path="/signup.html" element={<Navigate to="/signup" replace />} />
        <Route path="/dashboard.html" element={<Navigate to="/dashboard" replace />} />
        <Route path="/upload.html" element={<Navigate to="/upload" replace />} />
        <Route path="/analysis.html" element={<Navigate to="/analysis" replace />} />
        <Route path="/result.html" element={<Navigate to="/result" replace />} />
        <Route path="/projects.html" element={<Navigate to="/projects" replace />} />
        <Route path="/templates.html" element={<Navigate to="/templates" replace />} />
        <Route path="/tutorial.html" element={<Navigate to="/tutorial" replace />} />
        
        {/* 404 catch-all route */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
    </ThemeProvider>
  );
}

export default App;
