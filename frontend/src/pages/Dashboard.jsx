import { useNavigate } from "react-router-dom"
import {
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  CheckCircle2,
  FolderKanban,
  ListChecks,
  LogOut,
  Search,
  Users,
} from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import Sidebar from "@/components/dashboard/Sidebar"
import { cn } from "@/lib/utils"

const stats = [
  {
    label: "Total projects",
    value: "12",
    delta: "+2 this month",
    trend: "up",
    icon: FolderKanban,
  },
  {
    label: "Active tasks",
    value: "48",
    delta: "+6 this week",
    trend: "up",
    icon: ListChecks,
  },
  {
    label: "Completed",
    value: "31",
    delta: "+4 this week",
    trend: "up",
    icon: CheckCircle2,
  },
  {
    label: "Team members",
    value: "8",
    delta: "-1 this month",
    trend: "down",
    icon: Users,
  },
]

const projects = [
  {
    name: "Website Redesign",
    client: "Acme Corp",
    status: "In progress",
    progress: 68,
    due: "Dec 18",
  },
  {
    name: "Mobile App MVP",
    client: "Nimbus Labs",
    status: "In progress",
    progress: 42,
    due: "Jan 06",
  },
  {
    name: "CRM Migration",
    client: "Vertex",
    status: "At risk",
    progress: 25,
    due: "Dec 24",
  },
  {
    name: "Design System",
    client: "Internal",
    status: "Completed",
    progress: 100,
    due: "Done",
  },
]

const tasks = [
  {
    title: "Finalize wireframes",
    project: "Website Redesign",
    initials: "AR",
    priority: "High",
    due: "Today",
  },
  {
    title: "API integration",
    project: "Mobile App MVP",
    initials: "SK",
    priority: "Medium",
    due: "Tomorrow",
  },
  {
    title: "Data audit",
    project: "CRM Migration",
    initials: "MR",
    priority: "High",
    due: "Dec 10",
  },
  {
    title: "Component docs",
    project: "Design System",
    initials: "AR",
    priority: "Low",
    due: "Dec 12",
  },
]

const statusStyles = {
  "In progress":
    "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/20",
  "At risk":
    "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/20",
  Completed:
    "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20",
}

const priorityStyles = {
  High: "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/20",
  Medium:
    "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/20",
  Low: "bg-slate-50 text-slate-600 ring-slate-500/20 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-400/20",
}

const badgeStyles =
  "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset"

export default function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate("/login", { replace: true })
  }

  const initials = (user?.username || "?").slice(0, 2).toUpperCase()

  return (
    <div className="flex min-h-svh bg-muted/40">
      <Sidebar user={user} onLogout={handleLogout} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur lg:px-8">
          <div className="flex items-center gap-2 lg:hidden">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <FolderKanban className="size-4" />
            </div>
            <span className="text-sm font-semibold">PMS</span>
          </div>

          <div className="relative ml-auto hidden md:block">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search projects, tasks..."
              aria-label="Search"
              className="w-64 pl-8"
            />
          </div>

          <Button variant="ghost" size="icon" aria-label="Notifications">
            <Bell />
          </Button>

          <div className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-semibold">
            {initials}
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Log out"
            onClick={handleLogout}
          >
            <LogOut />
          </Button>
        </header>

        <main className="flex-1 space-y-6 p-4 lg:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-heading text-2xl font-semibold tracking-tight">
                Dashboard
              </h1>
              <p className="text-sm text-muted-foreground">
                Welcome back, {user?.username}. Here is what is happening today.
              </p>
            </div>
            <Button>New project</Button>
          </div>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map(({ label, value, delta, trend, icon: Icon }) => {
              const up = trend === "up"

              return (
                <Card key={label} size="sm">
                  <CardContent className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">{label}</p>
                      <span className="flex size-8 items-center justify-center rounded-lg bg-muted">
                        <Icon className="size-4 text-muted-foreground" />
                      </span>
                    </div>
                    <p className="text-2xl font-semibold tracking-tight">
                      {value}
                    </p>
                    <p
                      className={cn(
                        "flex items-center gap-1 text-xs",
                        up
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      )}
                    >
                      {up ? (
                        <ArrowUpRight className="size-3.5" />
                      ) : (
                        <ArrowDownRight className="size-3.5" />
                      )}
                      {delta}
                    </p>
                  </CardContent>
                </Card>
              )
            })}
          </section>

          <section className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Recent projects</CardTitle>
                <CardDescription>
                  Your most recently updated projects.
                </CardDescription>
                <CardAction>
                  <Button variant="ghost" size="sm">
                    View all
                  </Button>
                </CardAction>
              </CardHeader>
              <CardContent className="px-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="text-xs text-muted-foreground">
                      <tr className="border-y bg-muted/40">
                        <th className="px-4 py-2 font-medium">Project</th>
                        <th className="px-4 py-2 font-medium">Status</th>
                        <th className="px-4 py-2 font-medium">Progress</th>
                        <th className="px-4 py-2 font-medium">Due</th>
                      </tr>
                    </thead>
                    <tbody>
                      {projects.map((project) => (
                        <tr
                          key={project.name}
                          className="border-b last:border-0"
                        >
                          <td className="px-4 py-3">
                            <p className="font-medium">{project.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {project.client}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={cn(
                                badgeStyles,
                                statusStyles[project.status]
                              )}
                            >
                              {project.status}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
                                <div
                                  className="h-full rounded-full bg-primary"
                                  style={{ width: `${project.progress}%` }}
                                />
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {project.progress}%
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {project.due}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Upcoming tasks</CardTitle>
                <CardDescription>Next items to finish.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {tasks.map((task) => (
                  <div
                    key={task.title}
                    className="flex items-start gap-3 rounded-lg border p-3"
                  >
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                      {task.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {task.title}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {task.project}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            badgeStyles,
                            priorityStyles[task.priority]
                          )}
                        >
                          {task.priority}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <CalendarDays className="size-3.5" />
                          {task.due}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </section>
        </main>
      </div>
    </div>
  )
}
