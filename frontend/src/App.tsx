import { useEffect, useState, type FormEvent } from 'react'

type Priority = 'Low' | 'Medium' | 'High'
type Status = 'Open' | 'In progress' | 'Closed'
interface Ticket {
  id: number // 0 means not saved yet
  title: string
  requester: string
  priority: Priority
  status: Status
}

const priorities: Priority[] = ['Low', 'Medium', 'High']
const statuses: Status[] = ['Open', 'In progress', 'Closed']
const empty: Ticket = { id: 0, title: '', requester: '', priority: 'Medium', status: 'Open' }
const sample: Ticket[] = [
  { id: 1, title: 'Cannot log in', requester: 'Asha', priority: 'High', status: 'Open' },
  { id: 2, title: 'Printer not working', requester: 'Ravi', priority: 'Low', status: 'In progress' },
]
const badge: Record<Priority | Status, string> = {
  High: 'bg-red-50 text-red-700',
  Medium: 'bg-amber-50 text-amber-800',
  Low: 'bg-slate-100 text-slate-700',
  Open: 'bg-blue-50 text-blue-700',
  'In progress': 'bg-violet-50 text-violet-700',
  Closed: 'bg-emerald-50 text-emerald-700',
}
const field = 'rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-2 focus:outline-indigo-600'
const primary = 'rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700'

function load(): Ticket[] {
  try {
    return JSON.parse(localStorage.getItem('tickets') ?? 'null') ?? sample
  } catch {
    return sample
  }
}

export default function App() {
  const [tickets, setTickets] = useState<Ticket[]>(load)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Status | ''>('')
  const [form, setForm] = useState<Ticket | null>(null)
  const [deleting, setDeleting] = useState<Ticket | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    localStorage.setItem('tickets', JSON.stringify(tickets))
  }, [tickets])

  const shown = tickets.filter(
    (t) =>
      (!filter || t.status === filter) &&
      `${t.title} ${t.requester}`.toLowerCase().includes(search.trim().toLowerCase()),
  )
  const count = (s: Status | '') => tickets.filter((t) => !s || t.status === s).length

  function open(t: Ticket) {
    setError('')
    setForm({ ...t })
  }

  function save(e: FormEvent) {
    e.preventDefault()
    if (!form) return
    if (!form.title.trim() || !form.requester.trim()) {
      setError('Enter a title and a requester.')
      return
    }
    const id = form.id || Math.max(0, ...tickets.map((t) => t.id)) + 1
    setTickets(form.id ? tickets.map((t) => (t.id === id ? form : t)) : [{ ...form, id }, ...tickets])
    setForm(null)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:flex">
      <aside className="bg-slate-900 p-4 text-slate-300 md:w-56">
        <p className="mb-4 text-lg font-semibold text-white">Helpdesk</p>
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {(['', ...statuses] as const).map((s) => (
            <button key={s} data-testid={`nav-${s || 'all'}`} onClick={() => setFilter(s)}
              className={`flex justify-between gap-3 whitespace-nowrap rounded-md px-3 py-2 text-sm ${filter === s ? 'bg-slate-700 text-white' : 'hover:bg-slate-800'}`}>
              <span>{s || 'All tickets'}</span>
              <span>{count(s)}</span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="min-w-0 flex-1 p-4 md:p-8">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold">{filter || 'All tickets'}</h1>
          <button data-testid="create-ticket" className={primary} onClick={() => open(empty)}>Create ticket</button>
        </header>

        <input data-testid="search" aria-label="Search tickets" placeholder="Search by title or requester"
          className={`${field} mb-4 w-full max-w-sm`} value={search} onChange={(e) => setSearch(e.target.value)} />

        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-100 text-slate-600">
              <tr>
                {['ID', 'Title', 'Requester', 'Priority', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shown.map((t) => (
                <tr key={t.id} data-testid={`ticket-${t.id}`} className="whitespace-nowrap hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-500">T-{t.id}</td>
                  <td className="px-4 py-3 font-medium">{t.title}</td>
                  <td className="px-4 py-3">{t.requester}</td>
                  {[t.priority, t.status].map((v) => (
                    <td key={v} className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${badge[v]}`}>{v}</span>
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <button data-testid="edit" className="mr-4 text-indigo-700 hover:underline" onClick={() => open(t)}>Edit</button>
                    <button data-testid="delete" className="text-red-700 hover:underline" onClick={() => setDeleting(t)}>Delete</button>
                  </td>
                </tr>
              ))}
              {!shown.length && (
                <tr><td colSpan={6} data-testid="no-results" className="px-4 py-10 text-center text-slate-500">
                  No tickets found. Clear the search or create a ticket.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </main>

      {(form || deleting) && (
        <div className="fixed inset-0 grid place-items-center bg-slate-900/50 p-4">
          {form ? (
            <form onSubmit={save} className="w-full max-w-md space-y-4 rounded-lg bg-white p-6 shadow-xl">
              <h2 className="text-lg font-semibold">{form.id ? 'Edit ticket' : 'Create ticket'}</h2>
              <label className="block text-sm font-medium">Title
                <input data-testid="title" className={`${field} mt-1 w-full`} value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </label>
              <label className="block text-sm font-medium">Requester
                <input data-testid="requester" className={`${field} mt-1 w-full`} value={form.requester}
                  onChange={(e) => setForm({ ...form, requester: e.target.value })} />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-sm font-medium">Priority
                  <select data-testid="priority" className={`${field} mt-1 w-full`} value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}>
                    {priorities.map((p) => <option key={p}>{p}</option>)}
                  </select>
                </label>
                <label className="text-sm font-medium">Status
                  <select data-testid="status" className={`${field} mt-1 w-full`} value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as Status })}>
                    {statuses.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </label>
              </div>
              {error && <p data-testid="error" role="alert" className="text-sm text-red-700">{error}</p>}
              <div className="flex justify-end gap-2">
                <button type="button" data-testid="cancel" className={field} onClick={() => setForm(null)}>Cancel</button>
                <button data-testid="save" className={primary}>Save ticket</button>
              </div>
            </form>
          ) : deleting && (
            <div className="w-full max-w-sm space-y-4 rounded-lg bg-white p-6 shadow-xl">
              <p>Delete “{deleting.title}”? This can’t be undone.</p>
              <div className="flex justify-end gap-2">
                <button data-testid="keep" className={field} onClick={() => setDeleting(null)}>Keep ticket</button>
                <button data-testid="confirm-delete" className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white"
                  onClick={() => { setTickets(tickets.filter((t) => t.id !== deleting.id)); setDeleting(null) }}>
                  Delete ticket
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
