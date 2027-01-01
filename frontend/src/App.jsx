import { useEffect, useState } from "react";

const API = (import.meta.env.VITE_API_URL || "http://localhost:5000") + "/api/complaints";
const empty = { title: "", location: "", description: "" };

export default function App() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [adminKey, setAdminKey] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function request(url, method = "GET", body, asAdmin = false) {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json", ...(asAdmin && { "x-admin-key": adminKey }) },
      body: body && JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  }

  const load = () =>
    request(API).then(setList).catch(() => setMessage("Cannot reach the server. Check that it is running."));

  useEffect(() => { load(); }, []);

  async function run(action) {
    setMessage("");
    try {
      await action();
      await load();
      return true;
    } catch (err) {
      setMessage(err.message);
      return false;
    }
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    const ok = await run(() => request(editId ? `${API}/${editId}` : API, editId ? "PUT" : "POST", form));
    if (ok) { setForm(empty); setEditId(null); }
    setBusy(false);
  }

  const field = (name) => ({
    value: form[name],
    required: true,
    maxLength: name === "description" ? 1000 : 100,
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  return (
    <main>
      <h1>Campus Fix</h1>
      <p>Report a problem in your hostel or campus and track it until it is fixed.</p>

      <form onSubmit={submit}>
        <input placeholder="What is wrong?" {...field("title")} />
        <input placeholder="Where? e.g. Hostel B, Room 12" {...field("location")} />
        <textarea placeholder="Describe the problem" rows="3" {...field("description")} />
        <button disabled={busy}>{busy ? "Saving..." : editId ? "Save changes" : "Submit complaint"}</button>
        {editId && <button type="button" onClick={() => { setEditId(null); setForm(empty); }}>Cancel</button>}
      </form>

      {message && <p className="error">{message}</p>}

      <input type="password" placeholder="Admin key (staff only)" value={adminKey} onChange={(e) => setAdminKey(e.target.value)} />

      {list.length === 0 && <p>No complaints yet.</p>}
      {list.map((c) => (
        <article key={c._id} className={c.priority}>
          <h2>{c.title}</h2>
          <p><b>{c.priority} priority</b>, {c.category}, {c.location}</p>
          <p>{c.summary}</p>
          <p>Status: {c.status}{c.assignedTo && `, assigned to ${c.assignedTo}`}</p>
          {adminKey ? (
            <div>
              <select value={c.status} onChange={(e) => run(() => request(`${API}/${c._id}`, "PUT", { status: e.target.value }, true))}>
                <option>Pending</option><option>In Progress</option><option>Resolved</option>
              </select>
              <input placeholder="Assign to, then click away" defaultValue={c.assignedTo}
                onBlur={(e) => run(() => request(`${API}/${c._id}`, "PUT", { assignedTo: e.target.value }, true))} />
              <button onClick={() => run(() => request(`${API}/${c._id}`, "DELETE", null, true))}>Delete</button>
            </div>
          ) : (
            c.status === "Pending" && (
              <button onClick={() => { setEditId(c._id); setForm({ title: c.title, location: c.location, description: c.description }); window.scrollTo(0, 0); }}>Edit</button>
            )
          )}
        </article>
      ))}
    </main>
  );
}
