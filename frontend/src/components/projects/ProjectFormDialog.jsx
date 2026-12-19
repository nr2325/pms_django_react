import { useState } from "react"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import {
  clampProgress,
  PROJECT_STATUS_MAP,
  PROJECT_STATUS_OPTIONS,
} from "@/data/projects"

export default function ProjectFormDialog({
  open,
  onOpenChange,
  project,
  onSubmit,
}) {
  const isEditing = Boolean(project)

  const [name, setName] = useState(project?.name ?? "")
  const [description, setDescription] = useState(project?.description ?? "")
  const [status, setStatus] = useState(project?.status ?? "planning")
  const [progress, setProgress] = useState(
    String(project?.progress ?? 0),
  )
  const [dueDate, setDueDate] = useState(project?.due_date ?? "")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(event) {
    event.preventDefault()
    setError("")

    const trimmedName = name.trim()
    const progressNumber = Number(progress)

    if (!trimmedName) {
      setError("Project name is required.")
      return
    }

    if (
      !Number.isFinite(progressNumber) ||
      progressNumber < 0 ||
      progressNumber > 100
    ) {
      setError("Progress must be a number between 0 and 100.")
      return
    }

    const payload = {
      name: trimmedName,
      description: description.trim(),
      status,
      progress: clampProgress(progressNumber),
      due_date: dueDate || null,
    }

    setSubmitting(true)
    try {
      await onSubmit(payload)
      onOpenChange(false)
    } catch (err) {
      setError(err?.message || "Could not save the project. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  function handleOpenChange(nextOpen) {
    if (!submitting) {
      onOpenChange(nextOpen)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit project" : "New project"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the project details below."
              : "Add a new project to track its status and progress."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          {error && (
            <Alert variant="destructive">
              <AlertTitle>Could not save project</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex flex-col gap-2">
            <Label htmlFor="project-name">Name</Label>
            <Input
              id="project-name"
              name="name"
              placeholder="e.g. Website Redesign"
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={submitting}
              autoFocus
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="project-description">Description</Label>
            <Textarea
              id="project-description"
              name="description"
              placeholder="What is this project about?"
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="project-status">Status</Label>
              <Select
                value={status}
                onValueChange={setStatus}
                disabled={submitting}
              >
                <SelectTrigger id="project-status" className="w-full">
                  <SelectValue>
                    {(value) => PROJECT_STATUS_MAP[value] ?? value}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {PROJECT_STATUS_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="project-progress">Progress (%)</Label>
              <Input
                id="project-progress"
                name="progress"
                type="number"
                min={0}
                max={100}
                value={progress}
                onChange={(event) => setProgress(event.target.value)}
                disabled={submitting}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="project-due-date">Due date</Label>
            <Input
              id="project-due-date"
              name="due_date"
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              disabled={submitting}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting && <Spinner className="size-4" />}
              {submitting
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Create project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
