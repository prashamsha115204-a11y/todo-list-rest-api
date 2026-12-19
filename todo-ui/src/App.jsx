import React from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import {
  AuthProvider,
  AuthContext
} from './context/authContext';

import Login from './pages/login';
import Signup from './pages/signup';
import Dashboard from './pages/dashboard';

function ProtectedRoute({ children }) {
  const { token } = React.useContext(AuthContext);
  return token
    ? children
    : <Navigate to="/login" replace />;
}

export default function App() {

  return (
    <BrowserRouter>

      <AuthProvider>

        <Routes>

          <Route
            path="/"
            element={<Navigate to="/login" replace />}
          />

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/signup"
            element={<Signup />}
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="*"
            element={<Navigate to="/login" replace />}
          />

        </Routes>

      </AuthProvider>

    </BrowserRouter>

  );
}

