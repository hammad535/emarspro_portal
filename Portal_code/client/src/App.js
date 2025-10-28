import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Layout from './components/Layout/Layout';
import PrivateRoute from './components/Auth/PrivateRoute';
import LoginPage from './components/Auth/LoginPage';

import JobPostsManagementPage from './components/JobApplication/JobPostsManagementPage';
import ATSPage from './components/JobApplication/ATSPage';
import EmployeeDirectoryPage from './components/EmployeeDirectory/EmployeeDirectoryPage';
import ProfilePage from './components/Profile/ProfilePage';
import EventsPage from './components/Events/EventsPage';
import PoliciesPage from './components/Policies/PoliciesPage';
import TestLibrary from './components/Tests/TestLibrary';
import TestCreation from './components/Tests/TestCreation';
import ResultHandling from './components/Tests/ResultHandling';
import TestLaunch from './components/Tests/TestLaunch';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/tests/launch/:token" element={<TestLaunch />} />

        {/* Redirect root to login */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Protected routes */}
        <Route
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route path="/dashboard" element={<JobPostsManagementPage />} />
          <Route path="/jobs/posts" element={<JobPostsManagementPage />} />
          <Route path="/jobs/ats" element={<ATSPage />} />
          <Route path="/employee" element={<EmployeeDirectoryPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/tests/library" element={<TestLibrary />} />
          <Route path="/tests/create" element={<TestCreation />} />
          <Route path="/tests/results" element={<ResultHandling />} />
          <Route path="/policies" element={<PoliciesPage />} />
          <Route path="*" element={<div className="p-6 text-lg">Page not found</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
