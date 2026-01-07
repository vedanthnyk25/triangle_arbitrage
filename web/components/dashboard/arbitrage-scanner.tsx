"use client"

import { Card } from "@/components/ui/card"
import { motion, AnimatePresence } from "framer-motion"
import { TrendingUp, TrendingDown, Zap } from "lucide-react"

interface ArbitrageScannerProps {
  path: string[]
  returnValue: string
  timestamp: number
}

export function ArbitrageScanner({ path, returnValue, timestamp }: ArbitrageScannerProps) {
  const hasPath = path.length > 0
  const returnNum = Number.parseFloat(returnValue)
  const isProfit = returnNum > 0

  return (
    <Card className="h-full overflow-hidden flex flex-col">
      <div className="p-4 border-b border-neutral-800 bg-neutral-900/80">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-neutral-200">Live Scanner</h3>
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
            className="flex items-center gap-1.5"
          >
            <div className="h-1.5 w-1.5 rounded-full bg-blue-500" />
            <span className="text-xs text-blue-400 font-mono">SCANNING</span>
          </motion.div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <AnimatePresence mode="wait">
          {hasPath ? (
            <motion.div
              key={timestamp}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="w-full flex flex-col items-center justify-center gap-8"
            >
              {/* Path Visualization */}
              <div className="flex items-center gap-3 flex-wrap justify-center">
                {path.map((currency, index) => (
                  <div key={`${currency}-${index}`} className="flex items-center gap-3">
                    {/* Currency Node */}
                    <motion.div
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: index * 0.1, duration: 0.3 }}
                      className="relative"
                    >
                      <div className="px-4 py-2 rounded-full bg-gradient-to-br from-neutral-800 to-neutral-900 border border-neutral-700 shadow-lg">
                        <span className="font-mono text-sm font-semibold text-neutral-100">{currency}</span>
                      </div>
                      {/* Pulse animation */}
                      <motion.div
                        animate={{
                          scale: [1, 1.5, 1],
                          opacity: [0.3, 0, 0.3],
                        }}
                        transition={{
                          duration: 2,
                          repeat: Number.POSITIVE_INFINITY,
                          delay: index * 0.2,
                        }}
                        className="absolute inset-0 rounded-full bg-blue-500/30 blur-md -z-10"
                      />
                    </motion.div>

                    {/* Animated Arrow */}
                    {index < path.length - 1 && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 + 0.15, duration: 0.3 }}
                        className="relative flex items-center"
                      >
                        {/* Arrow line */}
                        <div className="w-8 h-[2px] bg-gradient-to-r from-blue-500 to-blue-400 relative overflow-hidden">
                          {/* Flowing animation */}
                          <motion.div
                            animate={{ x: [-32, 32] }}
                            transition={{
                              duration: 1.5,
                              repeat: Number.POSITIVE_INFINITY,
                              ease: "linear",
                            }}
                            className="absolute inset-0 w-4 bg-gradient-to-r from-transparent via-white to-transparent opacity-40"
                          />
                        </div>
                        {/* Arrow head */}
                        <div className="w-0 h-0 border-l-[6px] border-l-blue-400 border-t-[4px] border-t-transparent border-b-[4px] border-b-transparent" />
                      </motion.div>
                    )}
                  </div>
                ))}
              </div>

              {/* Return Value Display */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: path.length * 0.1 + 0.3, duration: 0.3 }}
                className="flex flex-col items-center gap-2"
              >
                <div className="flex items-center gap-2">
                  {isProfit ? (
                    <TrendingUp className="w-5 h-5 text-green-500" />
                  ) : (
                    <TrendingDown className="w-5 h-5 text-red-500" />
                  )}
                  <span className="text-xs text-neutral-500 uppercase tracking-wide">Expected Return</span>
                </div>
                <div className={`text-3xl font-bold font-mono ${isProfit ? "text-green-400" : "text-red-400"}`}>
                  {isProfit ? "+" : ""}
                  {(returnNum * 100).toFixed(4)}%
                </div>
                <div className="text-xs text-neutral-600 font-mono">{new Date(timestamp).toLocaleTimeString()}</div>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center text-neutral-600 gap-4"
            >
              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0],
                }}
                transition={{
                  duration: 3,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "easeInOut",
                }}
              >
                <Zap className="w-16 h-16 opacity-20" />
              </motion.div>
              <p className="text-sm text-center">Waiting for viable paths…</p>
              <p className="text-xs text-neutral-700">Scanning market opportunities</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  )
}
