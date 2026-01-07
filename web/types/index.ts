export interface Trade {
  id: string
  path: string[]
  profit_usd: string
  balance: string
  cost: string
  timestamp: number
}

export interface WalletState {
  balance: string
}
