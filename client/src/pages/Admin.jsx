import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icons.jsx'
import PageHead from '../components/PageHead.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { apiFetch } from '../services/api.js'

const TABS = [
  { id: 'overview', label: 'Overview & AI Knowledge' },
  { id: 'courses', label: 'Courses' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'faculty', label: 'Faculty' },
  { id: 'map', label: 'Campus Map' },
  { id: 'scholarships', label: 'Scholarships' },
  { id: 'clubs', label: 'Clubs' },
  { id: 'notes', label: 'Notes + PYQs' },
  { id: 'users', label: 'Users & Roles' },
]

export default function Admin() {
  const { user, isAdmin, loading } = useAuth()
  const [tab, setTab] = useState('overview')

  if (loading) {
    return <div className="container page-section"><p className="count">Checking permissions…</p></div>
  }

  if (!user || !isAdmin) {
    return (
      <div className="container page-section">
        <PageHead eyebrow="Restricted" title="Admin Console" sub="Only BMSathi Admins can add or edit campus data." />
        <div className="panel" style={{ maxWidth: 560 }}>
          <p style={{ marginBottom: 18 }}>
            {user
              ? `You are currently signed in as ${user.email} (${user.role}). Switch to an Admin account to make changes.`
              : 'Please sign in with an Admin @bmsce.ac.in account to access this dashboard.'}
          </p>
          <Link to="/login" className="btn btn--solid btn--sm">
            Go to Login <Icon name="arrow" size={16} />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container page-section">
      <PageHead
        eyebrow="Admin Console"
        title="Manage BMSathi"
        sub={`Signed in as ${user.name} (${user.email}). Changes made here update MongoDB and Sathi AI immediately.`}
      />

      <nav className="subnav" aria-label="Admin sections">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`chip ${tab === t.id ? 'is-active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {tab === 'overview' && <OverviewTab />}
      {tab === 'courses' && (
        <CollectionManager
          endpoint="courses"
          title="Courses"
          idKey="_id"
          fields={[
            { name: 'groupKey', label: 'Group Key (p-cycle, c-cycle, sem-3..sem-8)', required: true, defaultValue: 'sem-3' },
            { name: 'group', label: 'Group Label', required: true, defaultValue: 'Semester 3' },
            { name: 'semester', label: 'Semester (3-8 or blank for Year 1)', type: 'number' },
            { name: 'courseCode', label: 'Course Code', required: true },
            { name: 'courseName', label: 'Course Name', required: true },
            { name: 'credits', label: 'Credits', type: 'number', defaultValue: 3 },
            { name: 'category', label: 'Category (PCC, ESC, BSC, PEC…)', defaultValue: 'PCC' },
            { name: 'type', label: 'Type (core / elective)', defaultValue: 'core' },
          ]}
          columns={['group', 'courseCode', 'courseName', 'credits', 'category']}
        />
      )}
      {tab === 'calendar' && (
        <CollectionManager
          endpoint="calendar"
          title="Calendar Events & Holidays"
          fields={[
            { name: 'title', label: 'Event / Holiday Title', required: true },
            { name: 'type', label: 'Type (holiday | cie | see | event)', required: true, defaultValue: 'event' },
            { name: 'rawType', label: 'Display Type (Academic Event | Public Holiday)', defaultValue: 'Academic Event' },
            { name: 'startDate', label: 'Start Date (YYYY-MM-DD)', required: true },
            { name: 'endDate', label: 'End Date (YYYY-MM-DD)' },
            { name: 'appliesTo', label: 'Applies To', defaultValue: 'I, III & V Semesters' },
            { name: 'note', label: 'Note' },
          ]}
          columns={['startDate', 'title', 'type', 'appliesTo']}
        />
      )}
      {tab === 'faculty' && (
        <CollectionManager
          endpoint="faculty"
          title="Faculty Directory"
          fields={[
            { name: 'name', label: 'Full Name', required: true },
            { name: 'short_code', label: 'Short Code' },
            { name: 'designation', label: 'Designation', defaultValue: 'Assistant Professor' },
            { name: 'department', label: 'Department', defaultValue: 'Computer Science & Engineering' },
            { name: 'building', label: 'Building', defaultValue: 'PJ Block' },
            { name: 'floor', label: 'Floor Number', type: 'number', defaultValue: 4 },
            { name: 'cabin', label: 'Cabin' },
            { name: 'mobile', label: 'Mobile' },
          ]}
          columns={['name', 'department', 'building', 'floor', 'cabin']}
        />
      )}
      {tab === 'map' && <MapManagerTab />}
      {tab === 'scholarships' && (
        <CollectionManager
          endpoint="scholarships"
          title="Scholarships"
          fields={[
            { name: 'name', label: 'Scholarship Name', required: true },
            { name: 'type', label: 'Type (government | private)', required: true, defaultValue: 'government' },
            { name: 'provider', label: 'Provider / Department' },
            { name: 'amount', label: 'Amount / Benefits' },
            { name: 'lastDate', label: 'Last Date Text (e.g. 31-Dec-2026)' },
            { name: 'eligibility', label: 'Eligibility Criteria' },
            { name: 'applicationLink', label: 'Official Application Link' },
          ]}
          columns={['name', 'type', 'lastDate', 'amount']}
        />
      )}
      {tab === 'clubs' && (
        <CollectionManager
          endpoint="clubs"
          title="Clubs"
          fields={[
            { name: 'name', label: 'Club Name', required: true },
            { name: 'category', label: 'Category', defaultValue: 'Technical Club' },
            { name: 'description', label: 'Description', required: true },
            { name: 'instagramLink', label: 'Instagram / Website Link' },
          ]}
          columns={['name', 'category']}
        />
      )}
      {tab === 'notes' && (
        <CollectionManager
          endpoint="notes"
          title="Notes + PYQs Links"
          fields={[
            { name: 'name', label: 'Platform Name', required: true },
            { name: 'blurb', label: 'Description', required: true },
            { name: 'url', label: 'URL (https://...)', required: true },
            { name: 'order', label: 'Sort Order', type: 'number', defaultValue: 4 },
          ]}
          columns={['name', 'url', 'order']}
        />
      )}
      {tab === 'users' && <UsersTab />}
    </div>
  )
}

function OverviewTab() {
  const [stats, setStats] = useState(null)
  const [knowledge, setKnowledge] = useState({ pages: [], customNotes: [] })
  const [syncing, setSyncing] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [noteForm, setNoteForm] = useState({ title: '', content: '', url: 'https://bmsce.ac.in/' })

  const load = useCallback(async () => {
    try {
      const [s, k] = await Promise.all([apiFetch('/api/admin/stats'), apiFetch('/api/knowledge')])
      setStats(s.stats)
      setKnowledge(k)
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleSync = async () => {
    setSyncing(true)
    setStatusMsg('')
    try {
      const res = await apiFetch('/api/knowledge/sync', { method: 'POST' })
      setStatusMsg(`Synced ${res.synced} official bmsce.ac.in pages (${res.failed} failed).`)
      load()
    } catch (err) {
      setStatusMsg(err.message)
    } finally {
      setSyncing(false)
    }
  }

  const handleAddNote = async (e) => {
    e.preventDefault()
    if (!noteForm.title.trim() || !noteForm.content.trim()) return
    try {
      await apiFetch('/api/knowledge/note', { method: 'POST', body: JSON.stringify(noteForm) })
      setNoteForm({ title: '', content: '', url: 'https://bmsce.ac.in/' })
      setStatusMsg('Added custom notice to Sathi AI knowledge base.')
      load()
    } catch (err) {
      setStatusMsg(err.message)
    }
  }

  const deleteNote = async (id) => {
    await apiFetch(`/api/knowledge/${id}`, { method: 'DELETE' })
    load()
  }

  return (
    <div className="admin-stack">
      {stats && (
        <div className="admin-stats">
          {Object.entries(stats).map(([k, v]) => (
            <div className="admin-stat" key={k}>
              <span>{k}</span>
              <strong>{v}</strong>
            </div>
          ))}
        </div>
      )}

      <div className="two-col">
        <div className="panel">
          <h2 className="panel__title">Official Website RAG (`bmsce.ac.in`)</h2>
          <p className="count" style={{ marginTop: 0 }}>
            {knowledge.pages?.length || 0} pages &amp; notes currently indexed for Sathi AI.
          </p>
          <button type="button" className="btn btn--solid btn--sm" onClick={handleSync} disabled={syncing}>
            {syncing ? 'Crawling bmsce.ac.in…' : 'Sync Official bmsce.ac.in Pages'}
          </button>
          {statusMsg && <p className="form-ok" style={{ marginTop: 12 }}>{statusMsg}</p>}
        </div>

        <form className="panel admin-form" onSubmit={handleAddNote}>
          <h2 className="panel__title">Post Announcement (Notice Board + Sathi AI)</h2>
          <label className="field">
            <span>Title</span>
            <input className="input" value={noteForm.title} onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })} placeholder="e.g. Hostel Fee Notice 2026-27" required />
          </label>
          <label className="field">
            <span>Details (Sathi will cite this)</span>
            <textarea className="input" rows="3" value={noteForm.content} onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })} placeholder="Write announcement or FAQ answer…" required />
          </label>
          <label className="field">
            <span>Reference URL</span>
            <input className="input" value={noteForm.url} onChange={(e) => setNoteForm({ ...noteForm, url: e.target.value })} />
          </label>
          <button type="submit" className="btn btn--solid btn--sm">Publish to AI Knowledge</button>
        </form>
      </div>

      {knowledge.customNotes?.length > 0 && (
        <div className="panel">
          <h3 style={{ marginBottom: 12 }}>Custom Admin Notices</h3>
          <div className="admin-list">
            {knowledge.customNotes.map((n) => (
              <div className="admin-list__row" key={n._id}>
                <div>
                  <strong>{n.title}</strong>
                  <p className="count" style={{ margin: '4px 0 0' }}>{n.content}</p>
                </div>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => deleteNote(n._id)}>Delete</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function CollectionManager({ endpoint, title, fields, columns }) {
  const [items, setItems] = useState([])
  const [q, setQ] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.name, f.defaultValue ?? ''])),
  )
  const [msg, setMsg] = useState('')

  const load = useCallback(async () => {
    const res = await apiFetch(`/api/${endpoint}`)
    setItems(res.data || [])
  }, [endpoint])

  useEffect(() => { load() }, [load])

  const resetForm = () => {
    setEditingId(null)
    setForm(Object.fromEntries(fields.map((f) => [f.name, f.defaultValue ?? ''])))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMsg('')
    const payload = { ...form }
    fields.forEach((f) => {
      if (f.type === 'number' && payload[f.name] !== '' && payload[f.name] !== null) {
        payload[f.name] = Number(payload[f.name])
      }
    })
    if (editingId) {
      await apiFetch(`/api/${endpoint}/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) })
      setMsg('Updated record.')
    } else {
      await apiFetch(`/api/${endpoint}`, { method: 'POST', body: JSON.stringify(payload) })
      setMsg('Added new record.')
    }
    resetForm()
    load()
  }

  const startEdit = (item) => {
    setEditingId(item._id)
    setForm(Object.fromEntries(fields.map((f) => [f.name, item[f.name] ?? ''])))
  }

  const remove = async (id) => {
    await apiFetch(`/api/${endpoint}/${id}`, { method: 'DELETE' })
    load()
  }

  const filtered = items.filter((item) =>
    !q.trim() || JSON.stringify(item).toLowerCase().includes(q.trim().toLowerCase()),
  )

  return (
    <div className="two-col">
      <form className="panel admin-form" onSubmit={handleSubmit}>
        <h2 className="panel__title">{editingId ? `Edit ${title}` : `Add to ${title}`}</h2>
        {fields.map((f) => (
          <label className="field" key={f.name}>
            <span>{f.label}</span>
            <input
              className="input"
              type={f.type || 'text'}
              required={f.required}
              value={form[f.name] ?? ''}
              onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
            />
          </label>
        ))}
        <div className="calc__actions">
          <button type="submit" className="btn btn--solid btn--sm">
            {editingId ? 'Save Changes' : 'Add Record'}
          </button>
          {editingId && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={resetForm}>
              Cancel
            </button>
          )}
        </div>
        {msg && <p className="form-ok">{msg}</p>}
      </form>

      <div className="panel">
        <div className="toolbar" style={{ marginBottom: 12 }}>
          <h2 className="panel__title" style={{ margin: 0 }}>{title} ({filtered.length})</h2>
          <input
            className="input input--pill"
            style={{ maxWidth: 240, padding: '8px 14px' }}
            placeholder="Filter…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="table-wrap" style={{ maxHeight: 520, overflowY: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                {columns.map((c) => <th key={c}>{c}</th>)}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 60).map((item) => (
                <tr key={item._id}>
                  {columns.map((c) => <td key={c}>{String(item[c] ?? '—')}</td>)}
                  <td className="admin-actions">
                    <button type="button" className="chip" onClick={() => startEdit(item)}>Edit</button>
                    <button type="button" className="chip" onClick={() => remove(item._id)}>Del</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function MapManagerTab() {
  const [floors, setFloors] = useState([])
  const [floorKey, setFloorKey] = useState('Fourth')
  const [editingRoomId, setEditingRoomId] = useState(null)
  const [form, setForm] = useState({ roomNo: '', label: '', type: 'class', x: 40, y: 40, width: 120, height: 70 })

  const load = useCallback(async () => {
    const res = await apiFetch('/api/navigation')
    setFloors(res.data || [])
  }, [])

  useEffect(() => { load() }, [load])

  const floor = floors.find((f) => f.floorKey === floorKey)
  const rooms = (floor?.rooms || []).filter((r) => r.interactive)

  const submit = async (e) => {
    e.preventDefault()
    if (editingRoomId) {
      await apiFetch(`/api/navigation/${floorKey}/rooms/${editingRoomId}`, {
        method: 'PUT',
        body: JSON.stringify(form),
      })
    } else {
      await apiFetch(`/api/navigation/${floorKey}/rooms`, {
        method: 'POST',
        body: JSON.stringify(form),
      })
    }
    setEditingRoomId(null)
    setForm({ roomNo: '', label: '', type: 'class', x: 40, y: 40, width: 120, height: 70 })
    load()
  }

  const editRoom = (r) => {
    setEditingRoomId(r.id)
    setForm({ roomNo: r.roomNo, label: r.label, type: r.type, x: r.x, y: r.y, width: r.width, height: r.height })
  }

  const delRoom = async (roomId) => {
    await apiFetch(`/api/navigation/${floorKey}/rooms/${roomId}`, { method: 'DELETE' })
    load()
  }

  return (
    <div className="admin-stack">
      <div className="chips">
        {floors.map((f) => (
          <button key={f.floorKey} className={`chip ${f.floorKey === floorKey ? 'is-active' : ''}`} onClick={() => { setFloorKey(f.floorKey); setEditingRoomId(null) }}>
            {f.floorName}
          </button>
        ))}
      </div>

      <div className="two-col">
        <form className="panel admin-form" onSubmit={submit}>
          <h2 className="panel__title">{editingRoomId ? 'Edit Room' : `Add Room on ${floorKey} Floor`}</h2>
          <label className="field"><span>Room Label</span><input className="input" required value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} /></label>
          <label className="field"><span>Room Number / Ref</span><input className="input" value={form.roomNo} onChange={(e) => setForm({ ...form, roomNo: e.target.value })} /></label>
          <label className="field">
            <span>Type</span>
            <select className="select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {['class', 'lab', 'cabin', 'hall', 'office', 'util'].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <div className="login__two">
            <label className="field"><span>X</span><input className="input" type="number" value={form.x} onChange={(e) => setForm({ ...form, x: Number(e.target.value) })} /></label>
            <label className="field"><span>Y</span><input className="input" type="number" value={form.y} onChange={(e) => setForm({ ...form, y: Number(e.target.value) })} /></label>
            <label className="field"><span>Width</span><input className="input" type="number" value={form.width} onChange={(e) => setForm({ ...form, width: Number(e.target.value) })} /></label>
            <label className="field"><span>Height</span><input className="input" type="number" value={form.height} onChange={(e) => setForm({ ...form, height: Number(e.target.value) })} /></label>
          </div>
          <div className="calc__actions">
            <button type="submit" className="btn btn--solid btn--sm">{editingRoomId ? 'Save Room' : 'Add Room'}</button>
            {editingRoomId && <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditingRoomId(null)}>Cancel</button>}
          </div>
        </form>

        <div className="panel">
          <h2 className="panel__title">{floor?.floorName} Rooms ({rooms.length})</h2>
          <div className="table-wrap" style={{ maxHeight: 460, overflowY: 'auto' }}>
            <table className="table">
              <thead><tr><th>Ref</th><th>Label</th><th>Type</th><th>Actions</th></tr></thead>
              <tbody>
                {rooms.map((r) => (
                  <tr key={r.id}>
                    <td className="mono">{r.roomNo}</td>
                    <td>{r.label}</td>
                    <td>{r.type}</td>
                    <td className="admin-actions">
                      <button type="button" className="chip" onClick={() => editRoom(r)}>Edit</button>
                      <button type="button" className="chip" onClick={() => delRoom(r.id)}>Del</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

function UsersTab() {
  const [users, setUsers] = useState([])
  const load = useCallback(async () => {
    const res = await apiFetch('/api/auth/users')
    setUsers(res.data || [])
  }, [])
  useEffect(() => { load() }, [load])

  const toggleRole = async (u) => {
    const nextRole = u.role === 'admin' ? 'student' : 'admin'
    await apiFetch(`/api/auth/users/${u.id}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role: nextRole }),
    })
    load()
  }

  return (
    <div className="panel">
      <h2 className="panel__title">Registered @bmsce.ac.in Accounts ({users.length})</h2>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Dept / Sem</th><th>Action</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td className="mono">{u.email}</td>
                <td><span className={`role-pill role-pill--${u.role}`}>{u.role}</span></td>
                <td>{[u.department, u.semester ? `Sem ${u.semester}` : ''].filter(Boolean).join(' · ') || '—'}</td>
                <td>
                  <button type="button" className="chip" onClick={() => toggleRole(u)}>
                    Make {u.role === 'admin' ? 'Student' : 'Admin'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
