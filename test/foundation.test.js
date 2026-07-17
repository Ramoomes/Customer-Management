import assert from 'node:assert/strict'
import test from 'node:test'
import { createSeedState } from '../src/data/seedLeads.js'
import { filterLeads, getOverviewData, prependLeadNote, updateLeadWorkflow } from '../src/lib/leads.js'
import { loadLeadState, resetLeadState, STORAGE_KEY } from '../src/lib/storage.js'

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial))
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }
}

test('seed data matches the approved demo scenario', () => {
  const state = createSeedState(new Date(2026, 6, 16, 9))
  const overview = getOverviewData(state.leads, state.seedDate)

  assert.equal(state.seedDate, '2026-07-16')
  assert.equal(state.leads.length, 12)
  assert.deepEqual(overview.metrics, {
    newLeads: 3,
    followUpsDue: 5,
    bookedThisMonth: 3,
    openPipeline: 2215,
  })
  assert.equal(overview.needsAttention[0].customer.name, 'Ethan Clark')
  assert.equal(overview.recentLeads[0].customer.name, 'Emma Wilson')
})

test('saved seed date stays stable and invalid storage recovers', () => {
  const storage = memoryStorage()
  const first = loadLeadState(storage, new Date(2026, 6, 16))
  const second = loadLeadState(storage, new Date(2026, 6, 20))

  assert.equal(first.state.seedDate, '2026-07-16')
  assert.equal(second.state.seedDate, '2026-07-16')

  storage.setItem(STORAGE_KEY, '{broken json')
  const recovered = loadLeadState(storage, new Date(2026, 6, 21))
  assert.equal(recovered.recovered, true)
  assert.equal(recovered.state.seedDate, '2026-07-21')

  const reset = resetLeadState(storage, new Date(2026, 6, 22))
  assert.equal(reset.seedDate, '2026-07-22')
})

test('lead filters use the approved urgency order', () => {
  const state = createSeedState(new Date(2026, 6, 16, 9))
  const overdue = filterLeads(state.leads, { followUp: 'Overdue' }, state.seedDate)
  const deepCleaning = filterLeads(state.leads, { query: 'deep cleaning', status: 'New' }, state.seedDate)

  assert.deepEqual(overdue.map(({ customer }) => customer.name), ['Daniel Carter', 'Ethan Clark'])
  assert.deepEqual(deepCleaning.map(({ customer }) => customer.name), ['Emma Wilson'])
})

test('workflow updates preserve the approved business rules', () => {
  const state = createSeedState(new Date(2026, 6, 16, 9))
  const timestamp = '2026-07-16T12:00:00.000Z'
  const booked = updateLeadWorkflow(state.leads, 'emma-wilson', { status: 'Booked', followUpAt: '2026-07-20' }, timestamp)
  const withNote = prependLeadNote(booked, 'emma-wilson', '  Confirmed by text.  ', timestamp, 'note-2')
  const emma = withNote.find(({ id }) => id === 'emma-wilson')

  assert.equal(emma.status, 'Booked')
  assert.equal(emma.followUpAt, null)
  assert.equal(emma.bookedAt, timestamp)
  assert.equal(emma.notes[0].text, 'Confirmed by text.')
  assert.equal(prependLeadNote(withNote, 'emma-wilson', '   ', timestamp, 'note-3'), withNote)
  assert.deepEqual(getOverviewData(withNote, state.seedDate).metrics, {
    newLeads: 2,
    followUpsDue: 4,
    bookedThisMonth: 4,
    openPipeline: 1975,
  })
})
