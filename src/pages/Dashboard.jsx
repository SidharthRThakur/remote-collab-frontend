import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import WorkspaceList from "../components/WorkspaceList";

export default function Dashboard() {
  const [workspaces, setWorkspaces] = useState([]);
  const [documents, setDocuments] = useState([]);  // NEW: initialize documents state
  const [newName, setNewName] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) navigate("/login");
    fetchWorkspaces();
    fetchDocuments(); // NEW: fetch documents on mount
  }, [navigate]);

  const fetchWorkspaces = async () => {
    try {
      const res = await API.get("/workspaces");
      setWorkspaces(res.data);
    } catch (err) {
      console.error("Failed to load workspaces:", err);
    }
  };

  // NEW: Fetch documents for all workspaces
  const fetchDocuments = async () => {
    try {
      const res = await API.get("/documents"); // Adjust endpoint as used in your backend
      setDocuments(res.data || []);
    } catch (err) {
      setDocuments([]); // Fail gracefully
      console.error("Failed to load documents:", err);
    }
  };

  const createWorkspace = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      await API.post("/workspaces", { name: newName });
      setNewName("");
      fetchWorkspaces();
    } catch (err) {
      console.error("Failed to create workspace:", err);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-100 to-blue-200">
      <header className="flex justify-between items-center px-8 py-5 bg-white shadow-md border-b border-gray-100">
        <h1 className="text-2xl font-bold text-blue-700">R-Collab Dashboard</h1>
        <button
          onClick={logout}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition"
        >
          Logout
        </button>
      </header>
      <main className="p-8">
        <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Create a New Workspace
          </h2>
          <form
            onSubmit={createWorkspace}
            className="flex flex-col sm:flex-row gap-3 mb-8"
          >
            <input
              type="text"
              placeholder="Workspace name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="flex-1 border rounded-lg p-2 focus:ring-2 focus:ring-blue-400 outline-none"
            />
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold transition"
            >
              Create
            </button>
          </form>
          <div className="border-t border-gray-200 pt-5">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Your Workspaces
            </h2>
            <WorkspaceList
              workspaces={workspaces}
              documents={documents} // NEW: pass documents down as a prop
              onOpenChat={(id) => navigate(`/chat/${id}`)}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
