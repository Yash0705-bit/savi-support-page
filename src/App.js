// src/App.js
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./authContext";
import { ThemeProvider } from "./context/ThemeContext"; // need to be imported

// Import all your pages and components
import Login from "./pages/Login";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AnnotatorDashboard from "./pages/annotator/AnnotatorDashboard";
import ReviewerDashboard from "./pages/reviewer/ReviewerDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import AddProject from "./pages/modals/AddProject";
import AddChapter from "./pages/modals/AddChapter";
import AddSentences from "./pages/modals/AddSentences";
import AddSegments from "./pages/modals/AddSegments";
import AddUSRs from "./pages/modals/AddUSRs";
import ProjectsPage from "./pages/admin/ProjectsPage";
import ChapterDetailsPage from "./pages/admin/ChapterDetailsPage";
import ChaptersPage from "./pages/admin/ChaptersPage";
import UsersPage from "./pages/admin/UsersPage";
import AssignmentsPage from "./pages/admin/AssignmentsPage";
import RegisterPage from "./pages/Register";
import ResetPassword from "./pages/ResetPassword";
import ForgotPassword from "./pages/ForgotPassword";
import HomePage from "./pages/HomePage";
import DictionaryValidatorDashboard from "./pages/dictionary_validator/DictionaryValidatorDashboard";
import AnalyticsDashboard from "./pages/admin/analyticsdashbaord";
import HelpSupport from "./pages/admin/HelpSupport";
import SettingsPage from "./pages/admin/SettingsPage";
import FeedbackPage from './pages/annotator/FeedbackPage';
import SegmentValidationTab from './pages/annotator/SegmentValidationTab';
import AnnotatorChoice from './pages/modals/AnnotatorChoice';
import SupportPage from "./pages/SupportPage";

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Admin Routes */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/projects" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ProjectsPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/projects/new" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AddProject />
              </ProtectedRoute>
            } />
            <Route path="/admin/projects/:projectId/chapters" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ChaptersPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/projects/:projectId/chapters/new" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AddChapter />
              </ProtectedRoute>
            } />
            <Route path="/admin/projects/:projectId/chapters/:chapterId" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ChapterDetailsPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/add-sentences" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AddSentences />
              </ProtectedRoute>
            } />
            <Route path="/admin/add-segments" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AddSegments />
              </ProtectedRoute>
            } />
            <Route path="/admin/add-usrs" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AddUSRs />
              </ProtectedRoute>
            } />
            <Route path="/admin/users" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <UsersPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/assignments" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AssignmentsPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/analytics" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AnalyticsDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/support" element={<HelpSupport />} />
            <Route path="/admin/settings" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <SettingsPage />
              </ProtectedRoute>
            } />

            {/* Annotator Routes */}
            <Route path="/annotator" element={
              <ProtectedRoute allowedRoles={['annotator']}>
                <AnnotatorDashboard />
              </ProtectedRoute>
            } />
            <Route path="/annotator/feedback" element={
              <ProtectedRoute allowedRoles={['annotator']}>
                <FeedbackPage />
              </ProtectedRoute>
            } />
            <Route path="/annotator-choice" element={
              <ProtectedRoute allowedRoles={['annotator']}>
                <AnnotatorChoice />
              </ProtectedRoute>
            } />
            <Route path="/segment-validation" element={
              <ProtectedRoute allowedRoles={['annotator']}>
                <SegmentValidationTab />
              </ProtectedRoute>
            } />

            {/* Reviewer Route */}
            <Route path="/reviewer" element={
              <ProtectedRoute allowedRoles={['reviewer']}>
                <ReviewerDashboard />
              </ProtectedRoute>
            } />

            {/* Dictionary Validator */}
            <Route path="/dictionaryValidator" element={
              <ProtectedRoute allowedRoles={['dictionary_validator']}>
                <DictionaryValidatorDashboard />
              </ProtectedRoute>
            } />

            {/* Support Page - accessible to all authenticated roles */}
            <Route path="/support" element={<SupportPage />} />


          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
