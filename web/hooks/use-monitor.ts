import useSWR from "swr"
import { fetcher } from "@/lib/api"

interface MonitorData {
  path: string[]
  return: string // e.g. "-0.1500"
  timestamp: number
}

export function useMonitor() {
  const { data, error } = useSWR<MonitorData>("/monitor", fetcher, {
    refreshInterval: 500, // Fast refresh for "Live" feel
  })

  return {
    monitor: data || { path: [], return: "0.0000", timestamp: 0 },
    isLoading: !data && !error,
  }
}
