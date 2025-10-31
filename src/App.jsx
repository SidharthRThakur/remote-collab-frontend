import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Chat from "./pages/Chat";
import TaskBoard from "./pages/TaskBoard";
import DocEditor from "./pages/DocEditor";

export default function App() {
  const token = localStorage.getItem("token");
  return (
    <div className="min-h-screen bg-gray-100 text-gray-900">
      <Routes>
        <Route path="/" element={token ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/workspace/:workspaceId/chat" element={<Chat />} />
        <Route path="/workspace/:workspaceId/tasks" element={<TaskBoard />} />
        <Route path="/workspace/:workspaceId/docs/:docId" element={<DocEditor />} />

      </Routes>
    </div>
  );
}
