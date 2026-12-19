import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress"
import { projectProgress } from "@/data/dashboard"

export default function ProjectProgress() {
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Project Progress</CardTitle>
        <CardDescription>Completion status of active projects</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-center gap-6">
        {projectProgress.map((project) => {
          const value = Math.min(100, Math.max(0, project.progress))

          return (
            <Progress
              key={project.name}
              value={value}
              className="gap-1.5 [&_[data-slot=progress-indicator]]:bg-chart-1 [&_[data-slot=progress-track]]:h-2"
            >
              <ProgressLabel>{project.name}</ProgressLabel>
              <ProgressValue />
            </Progress>
          )
        })}
      </CardContent>
    </Card>
  )
}
