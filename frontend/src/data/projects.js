export const PROJECT_STATUS_OPTIONS = [
  { value: "planning", label: "Planning" },
  { value: "active", label: "Active" },
  { value: "on_hold", label: "On Hold" },
  { value: "completed", label: "Completed" },
]

export const PROJECT_STATUS_MAP = Object.fromEntries(
  PROJECT_STATUS_OPTIONS.map((option) => [option.value, option.label]),
)

export const PROJECT_STATUS_CLASSES = {
  planning:
    "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  active: "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  on_hold:
    "border-orange-500/20 bg-orange-500/10 text-orange-700 dark:text-orange-300",
  completed:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
}

export function clampProgress(value) {
  const number = Number(value)
  if (!Number.isFinite(number)) return 0
  return Math.min(100, Math.max(0, Math.round(number)))
}
