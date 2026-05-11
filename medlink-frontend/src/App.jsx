import { Navigate, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Chat from './pages/Chat';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Requests from './pages/Requests';
import Resources from './pages/Resources';
import Settings from './pages/Settings';
import { useAuth } from './context/AuthContext';

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/dashboard"
        element={(
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        )}
      />
      <Route
        path="/resources"
        element={(
          <PrivateRoute>
            <Resources />
          </PrivateRoute>
        )}
      />
      <Route
        path="/requests"
        element={(
          <PrivateRoute>
            <Requests />
          </PrivateRoute>
        )}
      />
      <Route
        path="/messages"
        element={(
          <PrivateRoute>
            <Chat />
          </PrivateRoute>
        )}
      />
      <Route
        path="/settings"
        element={(
          <PrivateRoute>
            <Settings />
          </PrivateRoute>
        )}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
