const ACTIVE_STATUSES = new Set(['New', 'Contacted', 'Quote Sent'])

export function getOverviewData(leads, today) {
  const month = today.slice(0, 7)
  const activeLeads = leads.filter(({ status }) => ACTIVE_STATUSES.has(status))
  const needsAttention = activeLeads
    .filter(({ followUpAt }) => followUpAt && followUpAt <= today)
    .sort((a, b) => a.followUpAt.localeCompare(b.followUpAt) || b.createdAt.localeCompare(a.createdAt))

  return {
    metrics: {
      newLeads: leads.filter(({ status }) => status === 'New').length,
      followUpsDue: needsAttention.length,
      bookedThisMonth: leads.filter(({ bookedAt }) => bookedAt?.slice(0, 7) === month).length,
      openPipeline: activeLeads.reduce(
        (sum, { estimate }) => sum + (estimate.min + estimate.max) / 2,
        0,
      ),
    },
    needsAttention,
    recentLeads: [...leads].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
  }
}

export function filterLeads(leads, { query = '', status = 'All statuses', followUp = 'All follow-ups' }, today) {
  const search = query.trim().toLowerCase()

  return leads
    .filter((lead) => !search || [
      lead.customer.name,
      lead.customer.email,
      lead.customer.phone,
      lead.service,
    ].some((value) => value.toLowerCase().includes(search)))
    .filter((lead) => status === 'All statuses' || lead.status === status)
    .filter((lead) => {
      if (followUp === 'All follow-ups') return true
      if (followUp === 'Not scheduled') return !lead.followUpAt
      if (!lead.followUpAt) return false
      if (followUp === 'Overdue') return lead.followUpAt < today
      if (followUp === 'Due today') return lead.followUpAt === today
      return lead.followUpAt > today
    })
    .sort((a, b) => {
      const urgency = (lead) => !lead.followUpAt ? 3 : lead.followUpAt < today ? 0 : lead.followUpAt === today ? 1 : 2
      return urgency(a) - urgency(b) || b.createdAt.localeCompare(a.createdAt)
    })
}

export function updateLeadWorkflow(leads, id, { status, followUpAt }, timestamp) {
  return leads.map((lead) => lead.id !== id ? lead : {
    ...lead,
    status,
    followUpAt: ['Booked', 'Lost'].includes(status) ? null : followUpAt || null,
    bookedAt: status === 'Booked' ? lead.bookedAt || timestamp : null,
    updatedAt: timestamp,
  })
}

export function prependLeadNote(leads, id, text, timestamp, noteId) {
  const note = text.trim()
  if (!note || note.length > 500) return leads

  return leads.map((lead) => lead.id !== id ? lead : {
    ...lead,
    notes: [{ id: noteId, text: note, createdAt: timestamp }, ...lead.notes],
    updatedAt: timestamp,
  })
}
