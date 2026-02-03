import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import Header from './components/Header';
import Login from './pages/Login';
import Register from './pages/Register';
import Workspaces from './pages/Workspaces';
import WorkspaceDashboard from './pages/WorkspaceDashboard';
import JoinWorkspace from './pages/JoinWorkspace';
import BoardPage from './pages/BoardPage';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <Router>
          <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />
            <main style={{ flex: 1, padding: 'var(--space-8)', overflow: 'hidden' }}>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route element={<ProtectedRoute />}>
                  <Route path="/" element={<Workspaces />} />
                  <Route path="/workspace/:id" element={<WorkspaceDashboard />} />
                  <Route path="/join/:code" element={<JoinWorkspace />} />
                  <Route path="/board/:id" element={<BoardPage />} />
                </Route>
              </Routes>
            </main>
          </div>
          </Router>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
