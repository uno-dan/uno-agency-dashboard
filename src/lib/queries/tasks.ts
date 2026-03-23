import { createClient } from "@/lib/supabase/server";

export async function getActiveTasks() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .select("*, clients(name, code)")
    .order("due_date", { ascending: true, nullsFirst: false });

  if (error) throw error;
  return data || [];
}

export function groupTasksByDueDate(tasks: Array<Record<string, unknown>>) {
  const now = new Date();
  const in14Days = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

  const overdue: typeof tasks = [];
  const upcoming: typeof tasks = [];
  const later: typeof tasks = [];
  const noDueDate: typeof tasks = [];

  for (const task of tasks) {
    const dueDate = task.due_date as string | null;
    if (!dueDate) { noDueDate.push(task); continue; }
    const due = new Date(dueDate);
    if (due < now) overdue.push(task);
    else if (due <= in14Days) upcoming.push(task);
    else later.push(task);
  }

  return { overdue, upcoming, later, noDueDate };
}
