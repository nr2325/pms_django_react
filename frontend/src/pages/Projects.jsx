import { useEffect, useState } from "react"
import { FolderKanban, Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { projectsApi } from "@/api/projects"
import DeleteProjectDialog from "@/components/projects/DeleteProjectDialog"
import ProjectFormDialog from "@/components/projects/ProjectFormDialog"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Spinner } from "@/components/ui/spinner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  clampProgress,
  PROJECT_STATUS_CLASSES,
  PROJECT_STATUS_MAP,
} from "@/data/projects"

function extractProjects(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.results)) return data.results
  return []
}

function formatDate(value) {
  if (!value) return "—"
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number)
  if (!year || !month || !day) return String(value)
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function getStatusLabel(status) {
  // Accept "Active" / "On Hold" as well as the canonical snake_case values.
  const normalized = String(status || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
  return {
    key: normalized,
    label: PROJECT_STATUS_MAP[normalized] ?? (status || "Unknown"),
  }
}

function loadErrorMessage(error) {
  if (error?.status === 404) {
    return "The projects API endpoint was not found. Make sure the backend provides /api/projects/."
  }
  return error?.message || "Could not load projects. Please try again."
}

function StatusBadge({ status }) {
  const { key, label } = getStatusLabel(status)
  return (
    <Badge
      variant="outline"
      className={PROJECT_STATUS_CLASSES[key] ?? ""}
    >
      {label}
    </Badge>
  )
}

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)

  const [formOpen, setFormOpen] = useState(false)
  const [formKey, setFormKey] = useState(0)
  const [editingProject, setEditingProject] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadProjects() {
      try {
        const data = await projectsApi.list({ signal: controller.signal })
        if (controller.signal.aborted) return
        setProjects(extractProjects(data))
        setLoading(false)
      } catch (error) {
        if (controller.signal.aborted) return
        setLoadError(loadErrorMessage(error))
        setLoading(false)
      }
    }

    loadProjects()
    return () => controller.abort()
  }, [reloadKey])

  function handleRetry() {
    setLoading(true)
    setLoadError("")
    setReloadKey((value) => value + 1)
  }

  function openCreateDialog() {
    setEditingProject(null)
    setFormKey((value) => value + 1)
    setFormOpen(true)
  }

  function openEditDialog(project) {
    setEditingProject(project)
    setFormKey((value) => value + 1)
    setFormOpen(true)
  }

  async function handleSave(payload) {
    if (editingProject) {
      try {
        const updated = await projectsApi.update(editingProject.id, payload)
        setProjects((current) =>
          current.map((project) =>
            project.id === editingProject.id
              ? {
                  ...project,
                  ...payload,
                  ...(updated && typeof updated === "object" ? updated : {}),
                  id: editingProject.id,
                }
              : project,
          ),
        )
      } catch (error) {
        toast.error("Could not update project", {
          description: error?.message || "Please try again.",
        })
        throw error
      }

      toast.success("Project updated", {
        description: `"${payload.name}" has been saved.`,
      })
      return
    }

    let created
    try {
      created = await projectsApi.create(payload)
    } catch (error) {
      toast.error("Could not create project", {
        description: error?.message || "Please try again.",
      })
      throw error
    }

    const newProject = {
      ...payload,
      ...(created && typeof created === "object" ? created : {}),
    }
    setProjects((current) => [newProject, ...current])
    toast.success("Project created", {
      description: `"${newProject.name}" has been added.`,
    })
  }

  async function handleDelete() {
    if (!deleteTarget) return
    const projectName = deleteTarget.name

    try {
      await projectsApi.remove(deleteTarget.id)
    } catch (error) {
      toast.error("Could not delete project", {
        description: error?.message || "Please try again.",
      })
      throw error
    }

    setProjects((current) =>
      current.filter((project) => project.id !== deleteTarget.id),
    )
    setDeleteTarget(null)
    toast.success("Project deleted", {
      description: `"${projectName}" has been removed.`,
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Projects</h2>
          <p className="text-sm text-muted-foreground">
            Create, track, and manage your projects.
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus />
          New project
        </Button>
      </div>

      {loading && (
        <Card>
          <CardContent className="flex items-center justify-center gap-2 p-10 text-sm text-muted-foreground">
            <Spinner className="size-5" />
            Loading projects...
          </CardContent>
        </Card>
      )}

      {!loading && loadError && (
        <Card>
          <CardContent className="flex flex-col items-start gap-3 p-6">
            <Alert variant="destructive" className="w-full">
              <AlertTitle>Could not load projects</AlertTitle>
              <AlertDescription>{loadError}</AlertDescription>
            </Alert>
            <Button variant="outline" onClick={handleRetry}>
              Try again
            </Button>
          </CardContent>
        </Card>
      )}

      {!loading && !loadError && projects.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <FolderKanban className="size-10 text-muted-foreground" />
            <div>
              <p className="font-medium">No projects yet</p>
              <p className="text-sm text-muted-foreground">
                Create your first project to get started.
              </p>
            </div>
            <Button onClick={openCreateDialog}>
              <Plus />
              New project
            </Button>
          </CardContent>
        </Card>
      )}

      {!loading && !loadError && projects.length > 0 && (
        <Card className="overflow-hidden py-0">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Project</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Due date</TableHead>
                  <TableHead className="pr-4 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects.map((project) => {
                  const progress = clampProgress(project.progress)

                  return (
                    <TableRow key={project.id ?? project.name}>
                      <TableCell className="max-w-sm py-3 pl-4 whitespace-normal">
                        <p className="font-medium">{project.name}</p>
                        {project.description && (
                          <p className="line-clamp-1 text-xs text-muted-foreground">
                            {project.description}
                          </p>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={project.status} />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress
                            value={progress}
                            aria-label={`${project.name} progress`}
                            className="w-24 [&_[data-slot=progress-indicator]]:bg-chart-1 [&_[data-slot=progress-track]]:h-2"
                          />
                          <span className="w-9 text-right text-xs text-muted-foreground tabular-nums">
                            {progress}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(project.due_date)}
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Edit ${project.name}`}
                            title="Edit project"
                            onClick={() => openEditDialog(project)}
                          >
                            <Pencil />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-destructive hover:text-destructive"
                            aria-label={`Delete ${project.name}`}
                            title="Delete project"
                            onClick={() => setDeleteTarget(project)}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <ProjectFormDialog
        key={formKey}
        open={formOpen}
        onOpenChange={setFormOpen}
        project={editingProject}
        onSubmit={handleSave}
      />

      <DeleteProjectDialog
        key={deleteTarget ? deleteTarget.id : "no-delete-target"}
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        project={deleteTarget}
        onConfirm={handleDelete}
      />
    </div>
  )
}
