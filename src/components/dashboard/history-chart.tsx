"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import type { VoiceLogEntry } from "@/lib/types"

const chartConfig = {
  hoarseness: {
    label: "Hoarseness",
    color: "hsl(var(--chart-1))",
  },
  breathiness: {
    label: "Breathiness",
    color: "hsl(var(--chart-2))",
  },
  vocalFatigue: {
    label: "Vocal Fatigue",
    color: "hsl(var(--chart-4))",
  },
} satisfies ChartConfig

interface HistoryChartProps {
  data: VoiceLogEntry[];
}

export function HistoryChart({ data }: HistoryChartProps) {
  const chartData = data.map(entry => ({
    date: new Date(entry.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    hoarseness: entry.hoarsenessScore,
    breathiness: entry.breathinessScore,
    vocalFatigue: entry.vocalFatigueScore,
  }));
  
  if (data.length === 0) {
    return (
        <div className="flex flex-col items-center justify-center h-64 rounded-lg bg-muted/50">
            <p className="text-muted-foreground">No voice log data yet.</p>
            <p className="text-sm text-muted-foreground/80">Record your voice to see your history.</p>
        </div>
    )
  }

  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
      <BarChart accessibilityLayer data={chartData}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="date"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          tickFormatter={(value) => value}
        />
        <YAxis domain={[0, 1]} tickLine={false} axisLine={false} tickMargin={10} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
        <Bar dataKey="hoarseness" fill="var(--color-hoarseness)" radius={4} />
        <Bar dataKey="breathiness" fill="var(--color-breathiness)" radius={4} />
        <Bar dataKey="vocalFatigue" fill="var(--color-vocalFatigue)" radius={4} />
      </BarChart>
    </ChartContainer>
  )
}
