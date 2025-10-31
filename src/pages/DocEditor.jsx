import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import * as Y from "yjs";
import { WebsocketProvider } from "y-websocket";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import API from "../api";

export default function DocEditor() {
  const { workspaceId, docId } = useParams();
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [editorValue, setEditorValue] = useState("");
  const ydoc = useRef(null);
  const provider = useRef(null);
  const ytext = useRef(null);

  useEffect(() => {
    ydoc.current = new Y.Doc();
    provider.current = new WebsocketProvider(
      "ws://localhost:1234", // Start a y-websocket-server locally!
      `doc-${docId}`,
      ydoc.current
    );
    ytext.current = ydoc.current.getText("quill");

    ytext.current.observe(event => {
      setEditorValue(ytext.current.toString());
    });

    // Load document meta and snapshot from backend
    API.get(`/documents/${workspaceId}`).then(res => {
      const doc = res.data.find((d) => d.id.toString() === docId);
      if (doc) setTitle(doc.title);
      if (doc && doc.content) ytext.current.insert(0, doc.content);
    });

    return () => {
      provider.current?.disconnect();
      ydoc.current?.destroy();
    };
  }, [docId, workspaceId]);

  // Save snapshot every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (docId) {
        setSaving(true);
        API.put(`/documents/${docId}`, { content: ytext.current?.toString() || "" }).finally(() => setSaving(false));
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [docId]);

  return (
    <div className="max-w-3xl mx-auto my-6 bg-white p-6 rounded shadow">
      <h1 className="text-xl font-bold mb-2">{title || "Untitled Doc"}</h1>
      {saving && <p>Saving...</p>}
      <ReactQuill
        theme="snow"
        value={editorValue}
        onChange={val => ytext.current && ytext.current.delete(0, ytext.current.length) || ytext.current.insert(0, val)}
      />
    </div>
  );
}
