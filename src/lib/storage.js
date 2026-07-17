import { createSeedState } from '../data/seedLeads.js'

export const STORAGE_KEY = 'serviceflow.leads.v1'

function isLeadState(value) {
  return value?.version === 1
    && typeof value.seedDate === 'string'
    && Array.isArray(value.leads)
    && value.leads.length > 0
}

function persist(storage, state) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

export function loadLeadState(storage, baseDate = new Date()) {
  let recovered = false

  try {
    const saved = storage?.getItem(STORAGE_KEY)

    if (saved) {
      const parsed = JSON.parse(saved)
      if (isLeadState(parsed)) return { state: parsed, recovered: false }
      recovered = true
    }
  } catch {
    recovered = true
  }

  const state = createSeedState(baseDate)
  persist(storage, state)
  return { state, recovered }
}

export function saveLeadState(storage, state) {
  return persist(storage, state)
}

export function resetLeadState(storage, baseDate = new Date()) {
  const state = createSeedState(baseDate)
  persist(storage, state)
  return state
}
