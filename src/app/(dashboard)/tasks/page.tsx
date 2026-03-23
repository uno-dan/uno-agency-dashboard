import { getActiveTasks, groupTasksByDueDate } from "@/lib/queries/tasks";
import { MetricTile } from "@/components/metric-tile";
import { TasksView } from "./tasks-view";

export default async function TasksPage() {
  const allTasks = await getActiveTasks();

  const tasks = allTasks as Array<{
    id: string;
    name: string;
    assignee: string | null;
    status: string | null;
    due_date: string | null;
    clients: { name: string; code: string } | null;
    [key: string]: unknown;
  }>;

  const { overdue } = groupTasksByDueDate(tasks as Array<Record<string, unknown>>);

  // Extract unique filter options
  const clientOptions = Array.from(
    new Set(
      tasks
        .map((t) => t.clients?.name)
        .filter((n): n is string => Boolean(n))
    )
  ).sort();

  const assigneeOptions = Array.from(
    new Set(
      tasks
        .map((t) => t.assignee)
        .filter((a): a is string => Boolean(a))
    )
  ).sort();

  const statusOptions = Array.from(
    new Set(
      tasks
        .map((t) => t.status)
        .filter((s): s is string => Boolean(s))
    )
  ).sort();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <h1 className="font-heading font-bold text-2xl text-[#f0f0f0]">Tasks</h1>
      </div>

      {/* KPI tiles */}
      <div className="grid grid-cols-4 gap-4">
        <MetricTile
          label="Overdue"
          value={String(overdue.length)}
          sub="Need immediate attention"
          colour={overdue.length > 0 ? "negative" : "positive"}
        />
        <MetricTile
          label="Total Tasks"
          value={String(tasks.length)}
          sub="Across all clients"
        />
        <MetricTile
          label="Clients"
          value={String(clientOptions.length)}
          sub="With active tasks"
        />
        <MetricTile
          label="Assignees"
          value={String(assigneeOptions.length)}
          sub="Team members"
        />
      </div>

      {/* Tasks view (client component for filtering) */}
      <TasksView
        tasks={tasks}
        clientOptions={clientOptions}
        assigneeOptions={assigneeOptions}
        statusOptions={statusOptions}
      />
    </div>
  );
}
