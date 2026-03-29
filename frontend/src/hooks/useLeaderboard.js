import { useEffect, useState } from 'react'
import { createLeaderboardSocket, fetchLeaderboard } from '../services/api'

export function useLeaderboard(mode = 'all') {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let ws
    fetchLeaderboard(mode)
      .then((data) => setEntries(data.entries || []))
      .finally(() => setLoading(false))

    ws = createLeaderboardSocket(mode, (payload) => {
      if (payload.type === 'leaderboard_update') {
        setEntries(payload.entries || [])
      }
    })

    return () => ws?.close()
  }, [mode])

  return { entries, loading }
}
