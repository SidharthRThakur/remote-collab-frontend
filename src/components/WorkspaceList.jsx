import { Link } from "react-router-dom";

export default function WorkspaceList({ workspaces, documents = [] }) {
  if (!workspaces.length) {
    return <p className="text-gray-600">No workspaces yet.</p>;
  }

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {workspaces.map((w) => {
        // Filter documents for this workspace
        const docsForWorkspace = documents.filter(d => d.workspaceId === w.id);
        return (
          <div
            key={w.id}
            className="bg-white shadow rounded-xl p-4 border hover:shadow-md transition"
          >
            <h2 className="text-lg font-semibold">{w.name}</h2>
            <p className="text-sm text-gray-500">
              Created: {new Date(w.createdAt).toLocaleDateString()}
            </p>

            <Link
              to={`/workspace/${w.id}/chat`}
              className="text-blue-600 hover:underline mt-2 inline-block"
            >
              Open Chat
            </Link>
            <br />
            <Link
              to={`/workspace/${w.id}/tasks`}
              className="text-blue-600 hover:underline mt-2 inline-block"
            >
              Open Tasks
            </Link>

            <div className="mt-4">
              <h3 className="font-semibold">Documents</h3>
              {docsForWorkspace.length === 0 && (
                <p className="text-gray-500 text-sm">No documents yet.</p>
              )}
              {docsForWorkspace.map((doc) => (
                <Link
                  key={doc.id}
                  to={`/workspace/${w.id}/docs/${doc.id}`}
                  className="text-blue-600 hover:underline block mt-1"
                >
                  {doc.title || "Untitled Doc"}
                </Link>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
