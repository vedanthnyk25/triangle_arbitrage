import useSWR from "swr"
import { fetcher } from "../lib/api"
import type { Trade, WalletState } from "@/types"

export function useDashboard() {
  const {
    data: wallet,
    error: walletError,
    isLoading: walletLoading,
  } = useSWR<WalletState>("/balance", fetcher, {
    refreshInterval: 2000,
  })

  const {
    data: trades,
    error: tradesError,
    isLoading: tradesLoading,
  } = useSWR<Trade[]>("/trades", fetcher, {
    refreshInterval: 1000,
  })

  return {
    wallet: wallet || { balance: "0" },
    trades: trades || [],
    isLoading: walletLoading || tradesLoading,
    isError: walletError || tradesError,
  }
}
