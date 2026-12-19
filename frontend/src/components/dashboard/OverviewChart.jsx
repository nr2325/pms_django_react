import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { monthlyOverview } from "@/data/dashboard"

const chartConfig = {
  projects: {
    label: "Projects",
    color: "var(--chart-1)",
  },
  tasks: {
    label: "Tasks",
    color: "var(--chart-2)",
  },
}

export default function OverviewChart() {
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Project Overview</CardTitle>
        <CardDescription>
          Projects and completed tasks over the last 6 months
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <ChartContainer config={chartConfig} className="h-72 w-full">
          <AreaChart
            data={monthlyOverview}
            margin={{ left: 0, right: 12, top: 8, bottom: 0 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
              width={32}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              allowDecimals={false}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dot" />}
            />
            <Area
              dataKey="projects"
              type="monotone"
              fill="var(--color-projects)"
              fillOpacity={0.18}
              stroke="var(--color-projects)"
              strokeWidth={2}
            />
            <Area
              dataKey="tasks"
              type="monotone"
              fill="var(--color-tasks)"
              fillOpacity={0.14}
              stroke="var(--color-tasks)"
              strokeWidth={2}
            />
            <ChartLegend content={<ChartLegendContent />} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
