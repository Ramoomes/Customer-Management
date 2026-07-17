import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  CalendarCheck2,
  CalendarDays,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Home,
  LayoutDashboard,
  Mail,
  Phone,
  RotateCcw,
  Search,
  StickyNote,
  UserRoundPlus,
  UsersRound,
  Waypoints,
  X,
} from 'lucide-react'
import { filterLeads, getOverviewData, prependLeadNote, updateLeadWorkflow } from './lib/leads.js'
import { loadLeadState, resetLeadState, saveLeadState } from './lib/storage.js'

const views = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'leads', label: 'Leads', icon: UsersRound },
]

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const shortDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
})

const fullDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

function formatDate(date) {
  return shortDate.format(new Date(`${date}T12:00:00`))
}

function initials(name) {
  return name.split(' ').map((part) => part[0]).join('')
}

function statusTone(status) {
  return status.toLowerCase().replaceAll(' ', '-')
}

function formatFullDate(date) {
  return fullDate.format(new Date(date.length === 10 ? `${date}T12:00:00` : date))
}

function followUpText(date, today) {
  if (!date) return 'Not scheduled'
  if (date === today) return 'Due today'
  if (date > today) return formatDate(date)
  const days = Math.round((new Date(`${today}T12:00:00`) - new Date(`${date}T12:00:00`)) / 86_400_000)
  return `${days} day${days === 1 ? '' : 's'} overdue`
}

function Overview({ state, onSelectLead }) {
  const { metrics, needsAttention, recentLeads } = getOverviewData(state.leads, state.seedDate)
  const metricCards = [
    { label: 'New leads', value: metrics.newLeads, helper: 'New requests', icon: UserRoundPlus, tone: 'blue' },
    { label: 'Follow-ups due', value: metrics.followUpsDue, helper: 'Need a reply', icon: Clock3, tone: 'amber' },
    { label: 'Booked this month', value: metrics.bookedThisMonth, helper: 'Confirmed jobs', icon: CalendarCheck2, tone: 'green' },
    { label: 'Open pipeline value', value: currency.format(metrics.openPipeline), helper: 'Active estimates', icon: CircleDollarSign, tone: 'violet' },
  ]

  return (
    <section className="page-shell" aria-labelledby="overview-title">
      <div className="page-heading">
        <p className="eyebrow">Overview</p>
        <h1 id="overview-title">Good morning, Sarah</h1>
        <p>Here’s what needs your attention today.</p>
      </div>

      <div className="metrics-grid" aria-label="Lead summary">
        {metricCards.map(({ label, value, helper, icon: Icon, tone }) => (
          <article className="metric-card" key={label}>
            <span className="metric-card__icon" data-tone={tone} aria-hidden="true">
              <Icon size={19} />
            </span>
            <p>{label}</p>
            <strong>{value}</strong>
            <span>{helper}</span>
          </article>
        ))}
      </div>

      <div className="attention-strip">
        <span className="attention-strip__icon" aria-hidden="true">
          <AlertCircle size={20} />
        </span>
        <div>
          <strong>{needsAttention.length} follow-ups need attention</strong>
          <span>Follow up today to keep these leads moving.</span>
        </div>
      </div>

      <div className="overview-grid">
        <section className="overview-panel" aria-labelledby="attention-title">
          <div className="section-heading">
            <div>
              <h2 id="attention-title">Needs attention</h2>
              <p>Due today and overdue</p>
            </div>
            <span className="section-count">{needsAttention.length}</span>
          </div>

          <div className="lead-list">
            {needsAttention.length ? needsAttention.map((lead) => {
              const overdue = lead.followUpAt < state.seedDate
              return (
                <button className="lead-row lead-row--button" key={lead.id} onClick={() => onSelectLead(lead)} type="button">
                  <span className="lead-avatar" aria-hidden="true">{initials(lead.customer.name)}</span>
                  <div className="lead-row__main">
                    <strong>{lead.customer.name}</strong>
                    <span>{lead.service}</span>
                  </div>
                  <div className="lead-row__meta">
                    <span className="due-label" data-overdue={overdue}>
                      <Clock3 size={14} aria-hidden="true" />
                      {overdue ? `Overdue · ${formatDate(lead.followUpAt)}` : 'Due today'}
                    </span>
                    <span className="status-badge" data-status={statusTone(lead.status)}>{lead.status}</span>
                  </div>
                </button>
              )
            }) : (
              <div className="empty-state">
                <CalendarCheck2 size={22} aria-hidden="true" />
                <strong>You’re all caught up</strong>
                <span>No follow-ups need attention today.</span>
              </div>
            )}
          </div>
        </section>

        <section className="overview-panel" aria-labelledby="recent-title">
          <div className="section-heading">
            <div>
              <h2 id="recent-title">Recent leads</h2>
              <p>Newest requests</p>
            </div>
          </div>

          <div className="lead-list">
            {recentLeads.map((lead) => (
              <button className="lead-row lead-row--button" key={lead.id} onClick={() => onSelectLead(lead)} type="button">
                <span className="lead-avatar" aria-hidden="true">{initials(lead.customer.name)}</span>
                <div className="lead-row__main">
                  <strong>{lead.customer.name}</strong>
                  <span>{lead.service}</span>
                </div>
                <div className="lead-row__meta">
                  <strong className="estimate">{currency.format((lead.estimate.min + lead.estimate.max) / 2)}</strong>
                  <span className="status-badge" data-status={statusTone(lead.status)}>{lead.status}</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </section>
  )
}

function LeadDialog({ lead, today, onClose, onSave, onAddNote }) {
  const dialogRef = useRef(null)
  const [draft, setDraft] = useState({ status: 'New', followUpAt: '' })
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!lead) return
    setDraft({ status: lead.status, followUpAt: lead.followUpAt || '' })
    setNote('')
    setError('')
    if (!dialogRef.current.open) dialogRef.current.showModal()
  }, [lead?.id])

  if (!lead) return null

  const close = () => dialogRef.current.close()
  const save = () => {
    if (!['Booked', 'Lost'].includes(draft.status) && draft.followUpAt && draft.followUpAt < today) {
      setError('Follow-up date cannot be earlier than today.')
      return
    }
    onSave(lead.id, draft)
    close()
  }
  const addNote = (event) => {
    event.preventDefault()
    if (!note.trim()) return
    onAddNote(lead.id, note)
    setNote('')
  }

  return (
    <dialog
      className="lead-dialog"
      ref={dialogRef}
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onClose={onClose}
      aria-labelledby="lead-dialog-title"
    >
      <div className="dialog-header">
        <div>
          <p className="eyebrow">Lead details</p>
          <h2 id="lead-dialog-title">{lead.customer.name}</h2>
        </div>
        <button className="icon-button" onClick={close} type="button" aria-label="Close lead details">
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="dialog-summary">
        <span className="status-badge" data-status={statusTone(lead.status)}>{lead.status}</span>
        <strong>{currency.format(lead.estimate.min)}–{currency.format(lead.estimate.max)}</strong>
      </div>

      <div className="dialog-body">
        <section className="detail-section">
          <h3>Contact</h3>
          <dl className="detail-list">
            <div><dt><Mail size={16} aria-hidden="true" />Email</dt><dd>{lead.customer.email}</dd></div>
            <div><dt><Phone size={16} aria-hidden="true" />Phone</dt><dd>{lead.customer.phone}</dd></div>
          </dl>
        </section>

        <section className="detail-section">
          <h3>Service details</h3>
          <dl className="detail-list">
            <div><dt><Home size={16} aria-hidden="true" />Service</dt><dd>{lead.service}</dd></div>
            <div><dt>Home</dt><dd>{lead.property.bedrooms} bed · {lead.property.bathrooms} bath · {lead.property.squareFeet.toLocaleString('en-US')} sq ft</dd></div>
            <div><dt>ZIP code</dt><dd>{lead.property.zip}</dd></div>
            <div><dt>Preferred date</dt><dd>{formatFullDate(lead.preferredDate)} · {lead.preferredTime}</dd></div>
          </dl>
        </section>

        <section className="detail-section">
          <h3>Follow-up</h3>
          <div className="workflow-fields">
            <label>
              <span>Status</span>
              <select name="lead-status" autoComplete="off" value={draft.status} onChange={(event) => {
                const status = event.target.value
                setDraft((current) => ({ ...current, status, followUpAt: ['Booked', 'Lost'].includes(status) ? '' : current.followUpAt }))
                setError('')
              }}>
                {['New', 'Contacted', 'Quote Sent', 'Booked', 'Lost'].map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>
            <label>
              <span>Follow-up date</span>
              <input
                aria-describedby={error ? 'follow-up-helper follow-up-error' : 'follow-up-helper'}
                disabled={['Booked', 'Lost'].includes(draft.status)}
                id="follow-up-date"
                min={today}
                name="follow-up-date"
                onInput={(event) => { setDraft((current) => ({ ...current, followUpAt: event.target.value })); setError('') }}
                type="date"
                value={draft.followUpAt}
              />
            </label>
          </div>
          {error && <p className="form-error" id="follow-up-error" role="alert">{error}</p>}
          <p className="field-helper" id="follow-up-helper"><CalendarDays size={14} aria-hidden="true" />Booked and lost leads do not need a follow-up.</p>
        </section>

        <section className="detail-section">
          <h3>Internal notes</h3>
          <form className="note-form" onSubmit={addNote}>
            <label htmlFor="internal-note">Add a private note</label>
            <textarea autoComplete="off" id="internal-note" name="internal-note" maxLength="500" onChange={(event) => setNote(event.target.value)} placeholder="Add context for the next follow-up…" value={note} />
            <div className="note-form__footer">
              <span>{note.length > 400 ? `${note.length}/500` : ''}</span>
              <button className="secondary-button" disabled={!note.trim()} type="submit">Add note</button>
            </div>
          </form>
          <div className="notes-list">
          {lead.notes.length ? lead.notes.map((savedNote) => (
            <article className="note-card" key={savedNote.id}>
              <StickyNote size={16} aria-hidden="true" />
              <div><p>{savedNote.text}</p><time dateTime={savedNote.createdAt}>{formatFullDate(savedNote.createdAt)}</time></div>
            </article>
          )) : <p className="empty-copy">No internal notes yet.</p>}
          </div>
        </section>
      </div>

      <div className="dialog-actions">
        <button className="secondary-button" onClick={close} type="button">Cancel</button>
        <button className="primary-button" onClick={save} type="button">Save changes</button>
      </div>
    </dialog>
  )
}

function Leads({ state, onSelectLead }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All statuses')
  const [followUp, setFollowUp] = useState('All follow-ups')
  const leads = filterLeads(state.leads, { query, status, followUp }, state.seedDate)
  const clearFilters = () => {
    setQuery('')
    setStatus('All statuses')
    setFollowUp('All follow-ups')
  }

  return (
    <section className="page-shell" aria-labelledby="leads-title">
      <div className="page-heading leads-heading">
        <div>
          <p className="eyebrow">Lead workspace</p>
          <h1 id="leads-title">Leads</h1>
          <p>Track every request from first contact to booking.</p>
        </div>
        <span className="lead-total">{leads.length} {leads.length === 1 ? 'lead' : 'leads'}</span>
      </div>

      <div className="filter-bar">
        <label className="search-field">
          <span className="sr-only">Search leads</span>
          <Search size={18} aria-hidden="true" />
          <input autoComplete="off" name="lead-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, email, phone, or service…" type="search" />
        </label>
        <label className="select-field">
          <span className="sr-only">Filter by status</span>
          <select autoComplete="off" name="status-filter" value={status} onChange={(event) => setStatus(event.target.value)}>
            {['All statuses', 'New', 'Contacted', 'Quote Sent', 'Booked', 'Lost'].map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label className="select-field">
          <span className="sr-only">Filter by follow-up</span>
          <select autoComplete="off" name="follow-up-filter" value={followUp} onChange={(event) => setFollowUp(event.target.value)}>
            {['All follow-ups', 'Overdue', 'Due today', 'Upcoming', 'Not scheduled'].map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
      </div>

      {leads.length ? (
        <>
          <div className="leads-table-wrap">
            <table className="leads-table">
              <thead><tr><th>Customer</th><th>Service</th><th>Estimate</th><th>Follow-up</th><th>Status</th><th><span className="sr-only">Open</span></th></tr></thead>
              <tbody>
                {leads.map((lead) => {
                  const overdue = lead.followUpAt && lead.followUpAt < state.seedDate
                  return (
                    <tr key={lead.id} data-overdue={overdue}>
                      <td><button className="customer-link" onClick={() => onSelectLead(lead)} type="button"><span className="lead-avatar" aria-hidden="true">{initials(lead.customer.name)}</span><span><strong>{lead.customer.name}</strong><small>{lead.customer.email}</small></span></button></td>
                      <td>{lead.service}</td>
                      <td className="estimate-range">{currency.format(lead.estimate.min)}–{currency.format(lead.estimate.max)}</td>
                      <td><span className="table-follow-up" data-overdue={overdue}>{overdue && <AlertCircle size={14} aria-hidden="true" />}{followUpText(lead.followUpAt, state.seedDate)}</span></td>
                      <td><span className="status-badge" data-status={statusTone(lead.status)}>{lead.status}</span></td>
                      <td><button className="icon-button icon-button--small" onClick={() => onSelectLead(lead)} type="button" aria-label={`Open ${lead.customer.name}`}><ChevronRight size={17} aria-hidden="true" /></button></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="lead-cards">
            {leads.map((lead) => {
              const overdue = lead.followUpAt && lead.followUpAt < state.seedDate
              return (
                <button className="lead-card" key={lead.id} data-overdue={overdue} onClick={() => onSelectLead(lead)} type="button">
                  <span className="lead-avatar" aria-hidden="true">{initials(lead.customer.name)}</span>
                  <span className="lead-card__main"><strong>{lead.customer.name}</strong><small>{lead.service}</small></span>
                  <span className="status-badge" data-status={statusTone(lead.status)}>{lead.status}</span>
                  <span className="lead-card__footer"><span className="table-follow-up" data-overdue={overdue}>{overdue && <AlertCircle size={14} aria-hidden="true" />}{followUpText(lead.followUpAt, state.seedDate)}</span><strong>{currency.format(lead.estimate.min)}–{currency.format(lead.estimate.max)}</strong></span>
                </button>
              )
            })}
          </div>
        </>
      ) : (
        <div className="filter-empty">
          <Search size={24} aria-hidden="true" />
          <h2>No leads match these filters.</h2>
          <p>Try a different search or clear the current filters.</p>
          <button className="primary-button" onClick={clearFilters} type="button">Clear filters</button>
        </div>
      )}
    </section>
  )
}

function App() {
  const [loaded] = useState(() => loadLeadState(window.localStorage))
  const [state, setState] = useState(loaded.state)
  const [activeView, setActiveView] = useState('overview')
  const [selectedLead, setSelectedLead] = useState(null)
  const [notice, setNotice] = useState(loaded.recovered ? 'Demo data was restored.' : '')

  useEffect(() => {
    if (!notice) return undefined
    const timeout = window.setTimeout(() => setNotice(''), 4000)
    return () => window.clearTimeout(timeout)
  }, [notice])

  const commitLeads = (leads, message, selectedId) => {
    const nextState = { ...state, leads }
    setState(nextState)
    setSelectedLead(selectedId ? leads.find(({ id }) => id === selectedId) : null)
    setNotice(saveLeadState(window.localStorage, nextState) ? message : 'Changes could not be saved in this browser.')
  }

  const saveWorkflow = (id, draft) => {
    const timestamp = new Date().toISOString()
    commitLeads(updateLeadWorkflow(state.leads, id, draft, timestamp), 'Changes saved.', id)
  }

  const addNote = (id, text) => {
    const timestamp = new Date().toISOString()
    commitLeads(prependLeadNote(state.leads, id, text, timestamp, crypto.randomUUID()), 'Note added.', id)
  }

  const resetDemo = () => {
    if (!window.confirm('Reset all changes and restore the original demo leads?')) return
    const nextState = resetLeadState(window.localStorage)
    setState(nextState)
    setSelectedLead(null)
    setNotice('Demo data restored.')
  }

  const renderView = () => {
    if (activeView === 'leads') {
      return <Leads state={state} onSelectLead={setSelectedLead} />
    }

    return <Overview state={state} onSelectLead={setSelectedLead} />
  }

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">
            <Waypoints size={20} strokeWidth={2.2} />
          </span>
          <span>ServiceFlow</span>
        </div>

        <nav className="sidebar__nav" aria-label="Primary navigation">
          {views.map(({ id, label, icon: Icon }) => (
            <button
              className="nav-item"
              data-active={activeView === id}
              key={id}
              onClick={() => setActiveView(id)}
              type="button"
              aria-current={activeView === id ? 'page' : undefined}
            >
              <Icon size={19} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <button className="reset-button" onClick={resetDemo} type="button" aria-label="Reset demo data">
          <RotateCcw size={17} aria-hidden="true" />
          <span>Reset demo data</span>
        </button>

        <div className="business-card">
          <span className="avatar" aria-hidden="true">BN</span>
          <div>
            <strong>BrightNest Cleaning</strong>
            <span>Owner workspace</span>
          </div>
        </div>
      </aside>

      <main className="main-content" id="main-content">
        <div className="live-region" role="status" aria-live="polite" aria-atomic="true">{notice}</div>
        {renderView()}
      </main>

      <nav className="mobile-nav" aria-label="Primary navigation">
        {views.map(({ id, label, icon: Icon }) => (
          <button
            className="mobile-nav__item"
            data-active={activeView === id}
            key={id}
            onClick={() => setActiveView(id)}
            type="button"
            aria-current={activeView === id ? 'page' : undefined}
          >
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <LeadDialog
        lead={selectedLead}
        today={state.seedDate}
        onAddNote={addNote}
        onClose={() => setSelectedLead(null)}
        onSave={saveWorkflow}
      />
      </div>
    </>
  )
}

export default App
