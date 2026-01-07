"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Radar, ArrowRight } from "lucide-react"

interface LivePathGraphProps {
  path: string[]
  returnValue: string
  timestamp: number
}

export function LivePathGraph({ path, returnValue, timestamp }: LivePathGraphProps) {
  const returnNum = Number.parseFloat(returnValue)
  const isPositive = returnNum >= 0
  const hasPath = path.length > 0

  return (
    <Card className="h-full flex flex-col relative overflow-hidden">
      <div className="p-5 border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radar className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-foreground">Live Scanner</h3>
          </div>
          <Badge
            className={`${
              hasPath ? "bg-accent/10 text-accent border-accent/20" : "bg-muted text-muted-foreground border-border"
            }`}
          >
            {hasPath ? "SCANNING" : "IDLE"}
          </Badge>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <AnimatePresence mode="wait">
          {hasPath ? (
            <motion.div
              key={timestamp}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full space-y-6"
            >
              <div className="flex flex-wrap items-center justify-center gap-3">
                {path.map((node, i) => (
                  <div key={`${node}-${i}`} className="flex items-center gap-3">
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="relative"
                    >
                      <div className="px-4 py-2 rounded-lg bg-primary/10 border border-primary/20 backdrop-blur-sm">
                        <span className="text-sm font-mono font-semibold text-primary">{node}</span>
                      </div>

                      {/* Animated pulse effect */}
                      <motion.div
                        className="absolute inset-0 rounded-lg bg-primary/20"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, 0.5, 0] }}
                        transition={{
                          duration: 2,
                          repeat: Number.POSITIVE_INFINITY,
                          delay: i * 0.2,
                        }}
                      />
                    </motion.div>

                    {i < path.length - 1 && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 + 0.05 }}
                      >
                        <ArrowRight className="w-4 h-4 text-muted-foreground" />
                      </motion.div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center space-y-4"
            >
              <motion.div
                animate={{
                  rotate: 360,
                  scale: [1, 1.1, 1],
                }}
                transition={{
                  rotate: { duration: 3, repeat: Number.POSITIVE_INFINITY, ease: "linear" },
                  scale: { duration: 2, repeat: Number.POSITIVE_INFINITY },
                }}
              >
                <Radar className="w-12 h-12 text-muted-foreground/50 mx-auto" />
              </motion.div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Scanning Markets</p>
                <p className="text-xs text-muted-foreground/70">Waiting for arbitrage opportunities...</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div
        className={`p-5 border-t border-border ${
          isPositive
            ? "bg-gradient-to-t from-accent/5 to-transparent"
            : "bg-gradient-to-t from-destructive/5 to-transparent"
        }`}
      >
        <div className="text-center space-y-1">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">Expected Return</p>
          <motion.p
            key={returnValue}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className={`text-2xl font-bold font-mono ${isPositive ? "text-accent" : "text-destructive"}`}
          >
            {isPositive ? "+" : ""}
            {returnValue}%
          </motion.p>
        </div>
      </div>

      {/* Background grid pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.02]">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
            linear-gradient(to right, currentColor 1px, transparent 1px),
            linear-gradient(to bottom, currentColor 1px, transparent 1px)
          `,
            backgroundSize: "20px 20px",
          }}
        />
      </div>
    </Card>
  )
}
