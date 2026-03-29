const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

export async function submitScore(payload) {
  const res = await fetch(`${API_BASE}/scores`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  if (!res.ok) throw new Error('Failed to submit score')
  return res.json()
}

export async function fetchLeaderboard(mode = 'all') {
  const res = await fetch(`${API_BASE}/leaderboard?mode=${mode}`)
  if (!res.ok) throw new Error('Failed to fetch leaderboard')
  return res.json()
}

export function createLeaderboardSocket(mode = 'all', onMessage) {
  const wsBase = (import.meta.env.VITE_WS_URL || 'ws://localhost:8000/api/ws/leaderboard').replace(/\/$/, '')
  const ws = new WebSocket(`${wsBase}/${mode}`)
  ws.onopen = () => ws.send('subscribe')
  ws.onmessage = (event) => onMessage(JSON.parse(event.data))
  return ws
}
