export function todayISO() {
  return new Date().toISOString().slice(0, 10)
}
export function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`
}
