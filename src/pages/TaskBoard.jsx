import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../api";

const STATUSES = ["ToDo", "InProgress", "Done"];

export default function TaskBoard() {
  const { workspaceId } = useParams();
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [newStatus, setNewStatus] = useState(STATUSES[0]);
  const [loading, setLoading] = useState(false);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/tasks/${workspaceId}`);
      setTasks(res.data);
    } catch (err) {
      console.error("Failed to load tasks", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTasks();
  }, [workspaceId]);

  const createTask = async () => {
    if (!newTask.trim()) return;
    try {
      await API.post("/tasks", {
        title: newTask,
        status: newStatus,
        workspaceId: Number(workspaceId),
      });
      setNewTask("");
      fetchTasks();
    } catch (err) {
      console.error("Failed to create task", err);
    }
  };

  const updateTaskStatus = async (id, status) => {
    try {
      await API.put(`/tasks/${id}`, { status });
      fetchTasks();
    } catch (err) {
      console.error("Failed to update task", err);
    }
  };

  const deleteTask = async (id) => {
    try {
      await API.delete(`/tasks/${id}`);
      fetchTasks();
    } catch (err) {
      console.error("Failed to delete task", err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6 bg-white rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-4">Task Board</h1>

      <div className="flex gap-4 mb-4">
        <input
          type="text"
          placeholder="New task title"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          className="border p-2 rounded flex-grow"
        />
        <select
          value={newStatus}
          onChange={(e) => setNewStatus(e.target.value)}
          className="border p-2 rounded"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button
          onClick={createTask}
          disabled={!newTask.trim()}
          className="bg-blue-600 text-white px-4 rounded hover:bg-blue-700"
        >
          Add Task
        </button>
      </div>

      {loading ? (
        <p>Loading tasks...</p>
      ) : (
        <div className="grid grid-cols-3 gap-6">
          {STATUSES.map((status) => (
            <div key={status} className="border rounded p-4 min-h-[300px]">
              <h2 className="text-xl font-semibold mb-2">{status}</h2>
              {tasks.filter((task) => task.status === status).length === 0 && (
                <p className="text-gray-400">No tasks</p>
              )}
              {tasks
                .filter((task) => task.status === status)
                .map((task) => (
                  <div
                    key={task.id}
                    className="bg-gray-100 rounded p-2 mb-2 flex justify-between items-center"
                  >
                    <span>{task.title}</span>
                    <div className="flex gap-2">
                      {STATUSES.filter((s) => s !== status).map((s) => (
                        <button
                          key={s}
                          onClick={() => updateTaskStatus(task.id, s)}
                          className="text-sm text-blue-600 hover:underline"
                        >
                          Move to {s}
                        </button>
                      ))}
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="text-sm text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
