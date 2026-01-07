"use client"

import { useDashboard } from "@/hooks/use-dashboard"
import { useMonitor } from "@/hooks/use-monitor"
import { StatCard } from "@/components/dashboard/stat-card"
import { TradeTable } from "@/components/dashboard/trade-table"
import { LivePathGraph } from "@/components/dashboard/live-path-graph"
import { Wallet, TrendingUp, Zap, Activity } from "lucide-react"

export default function Dashboard() {
  const { wallet, trades, isLoading, isError } = useDashboard()
  const { monitor } = useMonitor()

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-background text-destructive">
        <div className="text-center space-y-4">
          <Activity className="w-16 h-16 mx-auto animate-pulse" />
          <h1 className="text-2xl font-bold font-mono">CONNECTION ERROR</h1>
          <p className="text-muted-foreground">Backend service is offline. Check localhost:3000</p>
        </div>
      </div>
    )
  }

  const totalProfit = trades.reduce((sum, t) => sum + Number.parseFloat(t.profit_usd), 0).toFixed(2)
  const profitFloat = Number.parseFloat(totalProfit)

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h1 className="text-lg font-bold tracking-tight text-balance">TRIB APEX ENGINE</h1>
                  <p className="text-xs text-muted-foreground font-mono">Arbitrage Trading Terminal v2.0</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                  <div className="absolute inset-0 h-2 w-2 rounded-full bg-accent animate-ping" />
                </div>
                <span className="text-xs text-accent font-mono font-semibold">LIVE</span>
              </div>
              <div className="h-4 w-px bg-border" />
              <div className="text-xs text-muted-foreground font-mono">{new Date().toLocaleTimeString()}</div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard title="Wallet Balance" value={`$${wallet.balance}`} icon={Wallet} subValue="USDT" trend="neutral" />
          <StatCard
            title="Session P&L"
            value={profitFloat >= 0 ? `+$${totalProfit}` : `-$${Math.abs(profitFloat).toFixed(2)}`}
            icon={TrendingUp}
            subValue="Net Realized"
            trend={profitFloat >= 0 ? "up" : "down"}
          />
          <StatCard
            title="Executions"
            value={trades.length.toString()}
            icon={Activity}
            subValue="Total Trades"
            trend="up"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-280px)]">
          <div className="lg:col-span-2 h-full">
            <TradeTable trades={trades} />
          </div>

          <div className="h-full">
            <LivePathGraph path={monitor.path} returnValue={monitor.return} timestamp={monitor.timestamp} />
          </div>
        </div>
      </div>
    </main>
  )
}
