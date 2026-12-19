import { useAuth } from "@/context/AuthContext"
import OverviewChart from "@/components/dashboard/OverviewChart"
import ProjectProgress from "@/components/dashboard/ProjectProgress"

export default function Dashboard() {
  const { user } = useAuth()

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          Welcome back, {user?.username}
        </h2>
        <p className="text-sm text-muted-foreground">
          Here is a quick overview of your projects and tasks.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <OverviewChart />
        <ProjectProgress />
      </div>
    </div>
  )
}
