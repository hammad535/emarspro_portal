import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

import Dashboard from './components/Dashboard';
import LoginPage from './components/LoginPage';
import FormsPage from './components/FormsPage';
import ProposalForm from './components/forms/ProposalForm';
import LoanForm from './components/forms/LoanForm';
import ComplaintForm from './components/forms/ComplaintForm';
import ITRequestForm from './components/forms/ITRequestForm';

// 🆕 Imported testable forms
import ExitInterviewForm from './components/forms/InterviewForm';
import FeedbackForm from './components/forms/FeedbackForm';
import ProbationReviewForm from './components/forms/ProbationReviewForm';
import EmployeeDetailForm from './components/forms/EmployeeDetailForm';

// ✅ PrivateRoute component
const PrivateRoute = ({ children }) => {
  const isAuthenticated = !!localStorage.getItem('token');
  return isAuthenticated ? children : <Navigate to="/" />;
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));

  useEffect(() => {
    const handleStorageChange = () => {
      setIsAuthenticated(!!localStorage.getItem('token'));
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginPage setIsAuthenticated={setIsAuthenticated} />} />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/forms"
          element={
            <PrivateRoute>
              <FormsPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/forms/proposal"
          element={
            <PrivateRoute>
              <ProposalForm />
            </PrivateRoute>
          }
        />
        <Route
          path="/forms/loan"
          element={
            <PrivateRoute>
              <LoanForm />
            </PrivateRoute>
          }
        />
        <Route
          path="/forms/complaint"
          element={
            <PrivateRoute>
              <ComplaintForm />
            </PrivateRoute>
          }
        />
        <Route
          path="/forms/it-request"
          element={
            <PrivateRoute>
              <ITRequestForm />
            </PrivateRoute>
          }
        />

        {/* ✅ New form routes for testing */}
        <Route
          path="/forms/exit-interview"
          element={
            <PrivateRoute>
              <ExitInterviewForm />
            </PrivateRoute>
          }
        />
        <Route
          path="/forms/feedback"
          element={
            <PrivateRoute>
              <FeedbackForm />
            </PrivateRoute>
          }
        />
        <Route
          path="/forms/probation-review"
          element={
            <PrivateRoute>
              <ProbationReviewForm />
            </PrivateRoute>
          }
        />
        <Route
          path="/forms/employee-detail"
          element={
            <PrivateRoute>
              <EmployeeDetailForm />
            </PrivateRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
