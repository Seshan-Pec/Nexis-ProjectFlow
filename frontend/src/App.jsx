import { useEffect, useMemo, useState } from "react";
import { api } from "./api";
import { Activity, CheckCircle2, Circle, ClipboardList, LogOut, Plus, Search, Trash2, Pencil, X } from "lucide-react";

const emptyForm = { title: "", description: "", priority: "medium", status: "todo", dueDate: "" };
const columns = [
  { key: "todo", label: "To Do" },
  { key: "inprogress", label: "In Progress" },
  { key: "completed", label: "Completed" }
];

export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("SESH-FLOW_user") || "null"); } catch { return null; }
  });
  const [mode, setMode] = useState("login");
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadTasks() {
    const query = new URLSearchParams();
    if (search.trim()) query.set("search", search.trim());
    if (filter !== "all") query.set("status", filter);
    setTasks(await api(`/tasks?${query.toString()}`));
  }

  useEffect(() => {
    if (user) loadTasks().catch(err => setError(err.message));
  }, [user, search, filter]);

  async function authenticate(event) {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const result = await api(`/auth/${mode === "login" ? "login" : "register"}`, {
        method: "POST", body: JSON.stringify(authForm)
      });
      localStorage.setItem("SESH-FLOW_token", result.token);
      localStorage.setItem("SESH-FLOW_user", JSON.stringify(result.user));
      setUser(result.user);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  function logout() {
    localStorage.removeItem("SESH-FLOW_token");
    localStorage.removeItem("SESH-FLOW_user");
    setUser(null); setTasks([]); setError("");
  }

  function openCreate() {
    setEditing(null); setForm(emptyForm); setShowForm(true); setError("");
  }

  function openEdit(task) {
    setEditing(task._id);
    setForm({
      title: task.title, description: task.description || "",
      priority: task.priority, status: task.status,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : ""
    });
    setShowForm(true); setError("");
  }

  async function saveTask(event) {
    event.preventDefault(); setError("");
    try {
      const method = editing ? "PUT" : "POST";
      const path = editing ? `/tasks/${editing}` : "/tasks";
      await api(path, { method, body: JSON.stringify({ ...form, dueDate: form.dueDate || null }) });
      setShowForm(false); setForm(emptyForm); setEditing(null); await loadTasks();
    } catch (err) { setError(err.message); }
  }

  async function deleteTask(id) {
    if (!window.confirm("Delete this task?")) return;
    try { await api(`/tasks/${id}`, { method: "DELETE" }); await loadTasks(); }
    catch (err) { setError(err.message); }
  }

  async function moveTask(task, status) {
    if (task.status === status) return;
    try { await api(`/tasks/${task._id}`, { method: "PUT", body: JSON.stringify({ status }) }); await loadTasks(); }
    catch (err) { setError(err.message); }
  }

  const stats = useMemo(() => ({
    total: tasks.length,
    todo: tasks.filter(t => t.status === "todo").length,
    inprogress: tasks.filter(t => t.status === "inprogress").length,
    completed: tasks.filter(t => t.status === "completed").length
  }), [tasks]);

  if (!user) return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={authenticate}>
        <div className="brand-mark"><ClipboardList size={22}/></div>
        <p className="eyebrow">SESH-FLOW WORKSPACE</p>
        <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="muted">Organise your work. Keep your projects moving.</p>
        {mode === "register" && <label>Full name<input required value={authForm.name} onChange={e => setAuthForm({...authForm, name:e.target.value})} placeholder="Your name"/></label>}
        <label>Email address<input type="email" required value={authForm.email} onChange={e => setAuthForm({...authForm, email:e.target.value})} placeholder="you@example.com"/></label>
        <label>Password<input type="password" minLength="8" required value={authForm.password} onChange={e => setAuthForm({...authForm, password:e.target.value})} placeholder="At least 8 characters"/></label>
        {error && <p className="error">{error}</p>}
        <button className="primary full" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button>
        <p className="switch">{mode === "login" ? "New to SESH-FLOW?" : "Already have an account?"} <button type="button" className="link" onClick={() => {setMode(mode === "login" ? "register" : "login");setError("");}}> {mode === "login" ? "Create account" : "Sign in"}</button></p>
      </form>
    </main>
  );

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark"><ClipboardList size={21}/></span><span>SESH-FLOW</span></div>
        <div className="side-label">WORKSPACE</div>
        <div className="side-item active"><Activity size={17}/> Overview</div>
        <div className="side-item"><CheckCircle2 size={17}/> My tasks</div>
        <div className="sidebar-bottom"><div className="avatar">{user.name?.[0]?.toUpperCase()}</div><div className="user-meta"><strong>{user.name}</strong><small>{user.email}</small></div><button className="icon-btn" title="Sign out" onClick={logout}><LogOut size={17}/></button></div>
      </aside>

      <section className="main-panel">
        <header className="topbar"><div><p className="eyebrow">WORKSPACE / OVERVIEW</p><h1>Good work starts with a plan.</h1></div><button className="primary" onClick={openCreate}><Plus size={17}/> New task</button></header>
        {error && <div className="notice"><span>{error}</span><button className="icon-btn" onClick={() => setError("")}><X size={16}/></button></div>}
        <section className="stat-grid">
          <Stat label="Total tasks" value={stats.total} icon={<ClipboardList/>}/>
          <Stat label="To do" value={stats.todo} icon={<Circle/>}/>
          <Stat label="In progress" value={stats.inprogress} icon={<Activity/>}/>
          <Stat label="Completed" value={stats.completed} icon={<CheckCircle2/>}/>
        </section>

        <section className="board-section">
          <div className="board-heading"><div><h2>Project board</h2><p className="muted">Manage your tasks across each stage.</p></div><div className="filters"><div className="search-box"><Search size={16}/><input placeholder="Search tasks…" value={search} onChange={e => setSearch(e.target.value)}/></div><select value={filter} onChange={e => setFilter(e.target.value)}><option value="all">All statuses</option>{columns.map(c=><option key={c.key} value={c.key}>{c.label}</option>)}</select></div></div>

          <div className="kanban">
            {columns.map(column => {
              const items = tasks.filter(task => task.status === column.key);
              return <div className="kanban-column" key={column.key}
                onDragOver={e => e.preventDefault()}
                onDrop={e => {e.preventDefault(); const id=e.dataTransfer.getData("taskId"); const task=tasks.find(t=>t._id===id); if(task) moveTask(task,column.key);}}>
                <div className="column-title"><span className={`status-dot ${column.key}`}></span><strong>{column.label}</strong><span className="count">{items.length}</span></div>
                {items.map(task => <article className="task-card" key={task._id} draggable onDragStart={e=>e.dataTransfer.setData("taskId",task._id)}>
                  <div className="task-card-top"><span className={`priority ${task.priority}`}>{task.priority} priority</span><div className="task-actions"><button className="icon-btn" title="Edit" onClick={()=>openEdit(task)}><Pencil size={14}/></button><button className="icon-btn danger" title="Delete" onClick={()=>deleteTask(task._id)}><Trash2 size={14}/></button></div></div>
                  <h3>{task.title}</h3>{task.description && <p>{task.description}</p>}
                  {task.dueDate && <small className="due">Due {new Date(task.dueDate).toLocaleDateString()}</small>}
                </article>)}
                {items.length===0 && <div className="empty-column">Drop tasks here</div>}
              </div>;
            })}
          </div>
        </section>
      </section>

      {showForm && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowForm(false);}}><form className="task-modal" onSubmit={saveTask}>
        <div className="modal-heading"><div><p className="eyebrow">TASK DETAILS</p><h2>{editing ? "Edit task" : "Create a task"}</h2></div><button type="button" className="icon-btn" onClick={()=>setShowForm(false)}><X/></button></div>
        <label>Task title<input required maxLength="120" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Prepare project presentation"/></label>
        <label>Description<textarea rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Add details about this task"/></label>
        <div className="form-row"><label>Priority<select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label><label>Status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option value="todo">To Do</option><option value="inprogress">In Progress</option><option value="completed">Completed</option></select></label></div>
        <label>Due date<input type="date" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})}/></label>
        <div className="modal-actions"><button type="button" className="secondary" onClick={()=>setShowForm(false)}>Cancel</button><button className="primary">{editing ? "Save changes" : "Create task"}</button></div>
      </form></div>}
    </main>
  );
}

function Stat({label,value,icon}) {
  return <article className="stat-card"><div className="stat-icon">{icon}</div><p>{label}</p><strong>{value}</strong></article>;
}
