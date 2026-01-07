"use client"

import type { Trade } from "@/types"
import { Card } from "@/components/ui/card"
import { motion, AnimatePresence } from "framer-motion"
import { TrendingUp, Clock } from "lucide-react"

export function TradeTable({ trades }: { trades: Trade[] }) {
  return (
    <Card className="h-full overflow-hidden flex flex-col">
      <div className="p-5 border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-primary" />
          <h3 className="font-semibold text-foreground">Execution Log</h3>
          <span className="ml-auto text-xs text-muted-foreground font-mono">{trades.length} trades</span>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/30 sticky top-0 backdrop-blur-sm">
            <tr>
              <th className="px-6 py-3 text-left font-semibold">Time</th>
              <th className="px-6 py-3 text-left font-semibold">Path</th>
              <th className="px-6 py-3 text-right font-semibold">Cost</th>
              <th className="px-6 py-3 text-right font-semibold">P&L</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence mode="popLayout">
              {trades.map((trade, index) => {
                const profitNum = Number.parseFloat(trade.profit_usd)
                const isProfit = profitNum >= 0

                return (
                  <motion.tr
                    key={trade.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-t border-border hover:bg-muted/50 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3 h-3 text-muted-foreground" />
                        <span className="font-mono text-muted-foreground text-xs">
                          {new Date(trade.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <code className="text-primary font-mono text-xs bg-primary/5 px-2 py-1 rounded">
                        {trade.path.join(" → ")}
                      </code>
                    </td>
                    <td className="px-6 py-4 text-right font-mono text-muted-foreground">${trade.cost}</td>
                    <td
                      className={`px-6 py-4 text-right font-mono font-bold ${
                        isProfit ? "text-accent" : "text-destructive"
                      }`}
                    >
                      {isProfit ? "+" : ""}${trade.profit_usd}
                    </td>
                  </motion.tr>
                )
              })}
            </AnimatePresence>

            {trades.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center">
                  <div className="flex flex-col items-center gap-3 text-muted-foreground">
                    <Activity className="w-8 h-8 opacity-50" />
                    <p className="text-sm">No trades executed yet</p>
                    <p className="text-xs">Scanning for arbitrage opportunities...</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

function Activity({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  )
}
