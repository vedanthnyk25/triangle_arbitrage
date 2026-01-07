"use client"

import { Card } from "@/components/ui/card"
import type { LucideIcon } from "lucide-react"
import { motion } from "framer-motion"

interface StatCardProps {
  title: string
  value: string
  icon: LucideIcon
  subValue?: string
  trend?: "up" | "down" | "neutral"
}

export function StatCard({ title, value, icon: Icon, subValue, trend }: StatCardProps) {
  const trendColors = {
    up: "text-accent",
    down: "text-destructive",
    neutral: "text-foreground",
  }

  const iconColors = {
    up: "bg-accent/10 border-accent/20",
    down: "bg-destructive/10 border-destructive/20",
    neutral: "bg-primary/10 border-primary/20",
  }

  const iconTextColors = {
    up: "text-accent",
    down: "text-destructive",
    neutral: "text-primary",
  }

  return (
    <Card className="relative overflow-hidden p-6 hover:shadow-lg transition-all duration-300">
      <div className="flex items-start justify-between">
        <div className="space-y-2 flex-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
          <motion.h3
            key={value}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`text-3xl font-bold font-mono tracking-tight ${trendColors[trend || "neutral"]}`}
          >
            {value}
          </motion.h3>
          {subValue && <p className="text-xs text-muted-foreground font-mono">{subValue}</p>}
        </div>

        <div className={`p-3 rounded-xl border ${iconColors[trend || "neutral"]}`}>
          <Icon className={`w-5 h-5 ${iconTextColors[trend || "neutral"]}`} />
        </div>
      </div>

      <div
        className={`absolute bottom-0 left-0 right-0 h-1 ${
          trend === "up"
            ? "bg-gradient-to-r from-accent/0 via-accent/50 to-accent/0"
            : trend === "down"
              ? "bg-gradient-to-r from-destructive/0 via-destructive/50 to-destructive/0"
              : "bg-gradient-to-r from-primary/0 via-primary/30 to-primary/0"
        }`}
      />
    </Card>
  )
}
