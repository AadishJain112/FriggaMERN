import { useEffect, useMemo, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const emptyForm = {
  title: "",
  description: "",
  status: "todo",
  priority: "medium",
  dueDate: ""
};

function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [filters, setFilters] = useState({ status: "", priority: "", search: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function apiRequest(path, options = {}) {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers }
    });
    const body = await response.json();
    if (!response.ok) throw new Error(body.message || "Something went wrong");
    return body.data;
  }

  async function loadTasks() {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (filters.status) params.set("status", filters.status);
      if (filters.priority) params.set("priority", filters.priority);
      if (filters.search) params.set("search", filters.search);
      const data = await apiRequest(`/api/tasks${params.size ? `?${params}` : ""}`);
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, [filters.status, filters.priority]);

  useEffect(() => {
    const timer = setTimeout(loadTasks, 300);
    return () => clearTimeout(timer);
  }, [filters.search]);

  function updateForm(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submitTask(event) {
    event.preventDefault();
    setError("");
    try {
      const payload = { ...form, dueDate: form.dueDate || null };
      if (editingId) {
        await apiRequest(`/api/tasks/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload)
        });
      } else {
        await apiRequest("/api/tasks", {
          method: "POST",
          body: JSON.stringify(payload)
        });
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  function editTask(task) {
    setEditingId(task._id);
    setForm({
      title: task.title,
      description: task.description || "",
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    setError("");
    try {
      await apiRequest(`/api/tasks/${task._id}`, { method: "DELETE" });
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function updateStatus(task, status) {
    setError("");
    try {
      await apiRequest(`/api/tasks/${task._id}`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  const counts = useMemo(() => ({
    todo: tasks.filter((task) => task.status === "todo").length,
    active: tasks.filter((task) => task.status === "in-progress").length,
    done: tasks.filter((task) => task.status === "done").length
  }), [tasks]);

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">O</span> ORBIT</div>
        <nav aria-label="Primary navigation">
          <button className="nav-item active"><span>▦</span> Tasks</button>
          <button className="nav-item"><span>◫</span> Board</button>
        </nav>
        <div className="sidebar-footer">
          <span className="avatar">AJ</span>
          <div><strong>Aadish Jain</strong><small>Workspace</small></div>
        </div>
      </aside>

      <section className="content">
        <header className="topbar">
          <div>
            <p className="eyebrow">OPERATIONS</p>
            <h1>Task Board</h1>
          </div>
          <button className="primary-button" onClick={() => document.querySelector("#task-title")?.focus()}>
            + New task
          </button>
        </header>

        {error && <div className="alert" role="alert">{error}</div>}

        <section className="stats" aria-label="Task summary">
          <article><span className="stat-icon gray">○</span><div><strong>{counts.todo}</strong><small>To do</small></div></article>
          <article><span className="stat-icon blue">◷</span><div><strong>{counts.active}</strong><small>In progress</small></div></article>
          <article><span className="stat-icon green">✓</span><div><strong>{counts.done}</strong><small>Completed</small></div></article>
        </section>

        <div className="workspace">
          <section className="task-panel">
            <div className="filters">
              <input
                type="search"
                placeholder="Search tasks..."
                value={filters.search}
                onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
              />
              <select value={filters.status} onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}>
                <option value="">All status</option>
                <option value="todo">To do</option>
                <option value="in-progress">In progress</option>
                <option value="done">Done</option>
              </select>
              <select value={filters.priority} onChange={(event) => setFilters((current) => ({ ...current, priority: event.target.value }))}>
                <option value="">All priority</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="task-list">
              {loading ? (
                <div className="empty-state">Loading tasks...</div>
              ) : tasks.length === 0 ? (
                <div className="empty-state">
                  <span>✓</span>
                  <strong>No tasks found</strong>
                  <p>Create a task or adjust your filters.</p>
                </div>
              ) : tasks.map((task) => (
                <article className="task-card" key={task._id}>
                  <button
                    className={`check ${task.status === "done" ? "checked" : ""}`}
                    onClick={() => updateStatus(task, task.status === "done" ? "todo" : "done")}
                    aria-label={task.status === "done" ? "Mark incomplete" : "Mark complete"}
                  >{task.status === "done" ? "✓" : ""}</button>
                  <div className="task-main">
                    <div className="task-heading">
                      <h2 className={task.status === "done" ? "completed" : ""}>{task.title}</h2>
                      <span className={`priority ${task.priority}`}>{task.priority}</span>
                    </div>
                    {task.description && <p>{task.description}</p>}
                    <div className="task-meta">
                      {task.dueDate && <span>◷ {new Date(task.dueDate).toLocaleDateString()}</span>}
                      <select
                        value={task.status}
                        onChange={(event) => updateStatus(task, event.target.value)}
                        aria-label={`Status for ${task.title}`}
                      >
                        <option value="todo">To do</option>
                        <option value="in-progress">In progress</option>
                        <option value="done">Done</option>
                      </select>
                    </div>
                  </div>
                  <div className="task-actions">
                    <button onClick={() => editTask(task)} aria-label={`Edit ${task.title}`}>✎</button>
                    <button onClick={() => deleteTask(task)} aria-label={`Delete ${task.title}`}>⌫</button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <aside className="form-panel">
            <div className="form-header">
              <div>
                <p className="eyebrow">{editingId ? "EDITING" : "QUICK ADD"}</p>
                <h2>{editingId ? "Update task" : "Create task"}</h2>
              </div>
              {editingId && <button className="text-button" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>}
            </div>
            <form onSubmit={submitTask}>
              <label>
                Title
                <input id="task-title" name="title" value={form.title} onChange={updateForm} required minLength="3" maxLength="100" placeholder="What needs to be done?" />
              </label>
              <label>
                Description
                <textarea name="description" value={form.description} onChange={updateForm} maxLength="500" placeholder="Add useful details..." rows="4" />
              </label>
              <div className="form-row">
                <label>
                  Status
                  <select name="status" value={form.status} onChange={updateForm}>
                    <option value="todo">To do</option>
                    <option value="in-progress">In progress</option>
                    <option value="done">Done</option>
                  </select>
                </label>
                <label>
                  Priority
                  <select name="priority" value={form.priority} onChange={updateForm}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </label>
              </div>
              <label>
                Due date
                <input name="dueDate" type="date" value={form.dueDate} onChange={updateForm} />
              </label>
              <button className="submit-button" type="submit">{editingId ? "Save changes" : "Create task"}</button>
            </form>
          </aside>
        </div>
      </section>
    </main>
  );
}

export default App;
