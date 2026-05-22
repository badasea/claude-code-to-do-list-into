export type DueDateStatus = "overdue" | "today" | "upcoming";

export function getDueDateStatus(dueDate?: string): DueDateStatus | null {
  if (!dueDate) return null;
  const today = new Date().toISOString().split("T")[0];
  if (dueDate < today) return "overdue";
  if (dueDate === today) return "today";
  return "upcoming";
}

export function formatDueDate(dueDate: string): string {
  const date = new Date(dueDate + "T00:00:00");
  return date.toLocaleDateString("ko-KR", { month: "short", day: "numeric" });
}

export const dueDateColorMap: Record<DueDateStatus, string> = {
  overdue: "text-red-500 dark:text-red-400",
  today: "text-amber-500 dark:text-amber-400",
  upcoming: "text-gray-400 dark:text-gray-500",
};
