import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import FlockForm from "./pages/FlockForm";
import FlockDetail from "./pages/FlockDetail";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/flocks/new"
        element={
          <ProtectedRoute>
            <FlockForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/flocks/:id/edit"
        element={
          <ProtectedRoute>
            <FlockForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/flocks/:id"
        element={
          <ProtectedRoute>
            <FlockDetail />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}