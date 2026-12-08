import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Form, Modal, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import LZString from "lz-string";
import { getToken } from "../../auth/tokenStore";
import config from "../../config";
import "./note.css";

// Same logic as note.js: LZ-String compression with a prefix.
const LZ_PREFIX = "abc:"; // Fake encoder prefix
const B64_PREFIX = "enc:"; // legacy Base64 format, decode only

const encodeLz = (text?: string): string => {
  if (!text) return "";
  return LZ_PREFIX + LZString.compressToEncodedURIComponent(text);
};

// Legacy Base64 / plain text are still readable.
const decodeLz = (text?: string): string => {
  if (typeof text !== "string") return text ?? "";
  if (text.indexOf(LZ_PREFIX) === 0) {
    const out = LZString.decompressFromEncodedURIComponent(
      text.substring(LZ_PREFIX.length)
    );
    return out === null ? text : out;
  }
  if (text.indexOf(B64_PREFIX) === 0) {
    try {
      const bin = atob(text.substring(B64_PREFIX.length));
      return new TextDecoder().decode(
        Uint8Array.from(bin, (c) => c.charCodeAt(0))
      );
    } catch {
      return text;
    }
  }
  return text;
};

const decodeNote = <T extends NoteSummary>(note: T): T => ({
  ...note,
  title: decodeLz(note.title),
  ...("content" in note ? { content: decodeLz((note as Note).content) } : {}),
});

interface NoteSummary {
  id: number | string;
  title: string;
}

interface Note extends NoteSummary {
  content?: string;
  createdBy?: string;
}

const NotePage = () => {
  const navigate = useNavigate();
  const [notes, setNotes] = useState<NoteSummary[]>([]);
  const [selected, setSelected] = useState<Note | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);

  const api = useMemo(
    () =>
      axios.create({
        baseURL: config.url,
        headers: { Authorization: "Bearer " + getToken() },
      }),
    []
  );

  const handleError = useCallback(
    (error: any) => {
      console.error("Note API error:", error);
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        alert("JWT expired, please login again");
        navigate("/login");
      } else {
        alert("Request failed: " + (error?.message ?? error));
      }
    },
    [navigate]
  );

  const selectNote = useCallback(
    async (id: number | string) => {
      try {
        const res = await api.get<Note>("/api/noteId", { params: { id } });
        setSelected(decodeNote(res.data));
      } catch (e) {
        handleError(e);
      }
    },
    [api, handleError]
  );

  const refresh = useCallback(
    async (selectId?: number | string) => {
      setLoading(true);
      try {
        const res = await api.get<NoteSummary[]>("/api/note");
        setNotes(res.data.map((n) => decodeNote(n)));
        if (selectId !== undefined && selectId !== null) await selectNote(selectId);
        else setSelected(null);
      } catch (e) {
        handleError(e);
      } finally {
        setLoading(false);
      }
    },
    [api, selectNote, handleError]
  );

  useEffect(() => {
    if (!getToken()) {
      alert("You need login");
      navigate("/login");
      return;
    }
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter((n) => (n.title || "").toLowerCase().includes(q));
  }, [notes, search]);

  const openNew = () => {
    setEditing(false);
    setTitle("");
    setContent("");
    setShowModal(true);
  };

  const [copied, setCopied] = useState(false);

  const copyContent = async () => {
    if (!selected) return;
    const text = selected.content ?? "";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for non-secure contexts (http) where the Clipboard API is unavailable
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const openEdit = () => {
    if (!selected) return;
    setEditing(true);
    setTitle(selected.title);
    setContent(selected.content ?? "");
    setShowModal(true);
  };

  const save = async () => {
    const t = title.trim();
    if (!t) return;
    setSaving(true);
    try {
      let id: number | string | undefined;
      if (editing && selected) {
        await api.put("/api/noteId", {
          id: selected.id,
          title: encodeLz(t),
          content: encodeLz(content),
          createdBy: selected.createdBy,
        });
        id = selected.id;
      } else {
        const res = await api.post("/api/note", {
          title: encodeLz(t),
          content: encodeLz(content),
        });
        id = res.data?.id;
      }
      setShowModal(false);
      await refresh(id);
    } catch (e) {
      handleError(e);
    } finally {
      setSaving(false);
    }
  };

  const deleteOne = async () => {
    if (!selected || !window.confirm("Delete this note?")) return;
    try {
      await api.delete("/api/noteId", { params: { id: selected.id } });
      await refresh();
    } catch (e) {
      handleError(e);
    }
  };

  const deleteAll = async () => {
    if (!window.confirm("Delete ALL notes?")) return;
    try {
      await api.delete("/api/note");
      await refresh();
    } catch (e) {
      handleError(e);
    }
  };

  return (
    <div className="note-page">
      <div className="note-app">
        <aside className="note-sidebar">
          <div className="note-sidebar-head">
            <div className="d-flex align-items-center mb-3">
              <h5 className="flex-grow-1 m-0 fw-bold">📝 Notes</h5>
              <Button size="sm" className="rounded-pill px-3" onClick={openNew}>
                + Add
              </Button>
            </div>
            <Form.Control
              type="search"
              className="rounded-pill"
              placeholder="Search notes"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="note-list">
            {loading ? (
              <div className="p-4 text-center">
                <Spinner animation="border" size="sm" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-4 text-center text-muted">
                {notes.length ? "No match" : "No notes yet"}
              </div>
            ) : (
              filtered.map((n) => (
                <div
                  key={n.id}
                  className={"note-item" + (selected?.id === n.id ? " active" : "")}
                  onClick={() => selectNote(n.id)}
                >
                  <div className="note-item-title">{n.title}</div>
                </div>
              ))
            )}
          </div>

          <div className="note-sidebar-foot text-end">
            <Button
              variant="outline-danger"
              size="sm"
              onClick={deleteAll}
              disabled={notes.length === 0}
            >
              Delete All
            </Button>
          </div>
        </aside>

        <section className="note-viewer">
          {selected ? (
            <>
              <div className="note-viewer-head">
                <h4>{selected.title}</h4>
                <Button variant="outline-secondary" size="sm" onClick={copyContent}>
                  {copied ? "Copied!" : "Copy"}
                </Button>
                <Button variant="outline-primary" size="sm" onClick={openEdit}>
                  Edit
                </Button>
                <Button variant="outline-danger" size="sm" onClick={deleteOne}>
                  Delete
                </Button>
              </div>
              <div className="note-viewer-body">{selected.content}</div>
            </>
          ) : (
            <div className="note-empty">
              <div className="note-empty-icon">📄</div>
              <div>Select a note to view its content</div>
            </div>
          )}
        </section>
      </div>

      <Modal
        show={showModal}
        onHide={() => setShowModal(false)}
        size="xl"
        centered
        fullscreen="lg-down"
        scrollable
        onEntered={() => document.getElementById("note-title")?.focus()}
      >
        <Modal.Header closeButton>
          <Modal.Title>{editing ? "Edit note" : "New note"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Title</Form.Label>
            <Form.Control
              id="note-title"
              type="text"
              placeholder="Note title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Form.Group>
          <Form.Group>
            <Form.Label>Content</Form.Label>
            <Form.Control
              as="textarea"
              placeholder="Write your note..."
              style={{ height: "60vh", resize: "vertical" }}
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button onClick={save} disabled={saving || !title.trim()}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default NotePage;
