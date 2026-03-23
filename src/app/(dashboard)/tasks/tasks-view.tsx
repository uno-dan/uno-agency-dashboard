"use client";

import { useState, useMemo } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTable } from "@/components/data-table";
function groupTasksByDueDate(tasks: TaskRow[]) {
  const now = new Date();
  const in14Days = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

  const overdue: TaskRow[] = [];
  const upcoming: TaskRow[] = [];
  const later: TaskRow[] = [];
  const noDueDate: TaskRow[] = [];

  for (const task of tasks) {
    if (!task.due_date) { noDueDate.push(task); continue; }
    const due = new Date(task.due_date);
    if (due < now) overdue.push(task);
    else if (due <= in14Days) upcoming.push(task);
    else later.push(task);
  }

  return { overdue, upcoming, later, noDueDate };
}

interface TaskRow {
  id: string;
  name: string;
  assignee: string | null;
  status: string | null;
  due_date: string | null;
  clients: { name: string; code: string } | null;
  [key: string]: unknown;
}

interface TasksViewProps {
  tasks: TaskRow[];
  clientOptions: string[];
  assigneeOptions: string[];
  statusOptions: string[];
}

function daysRemaining(dueDate: string): number {
  const due = new Date(dueDate);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return Math.round((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function DaysCell({ dueDate }: { dueDate: string | null }) {
  if (!dueDate) return <span className="text-[#a0a0a0]">—</span>;
  const days = daysRemaining(dueDate);
  if (days < 0) {
    return (
      <span className="text-negative font-medium">
        {Math.abs(days)}d overdue
      </span>
    );
  }
  if (days === 0) {
    return <span className="text-warning font-medium">Today</span>;
  }
  return <span className="text-[#f0f0f0]/70">in {days}d</span>;
}

const ALL = "all";

type TaskRecord = Record<string, unknown>;

const columns = [
  {
    key: "client",
    label: "Client",
    render: (row: TaskRecord) => {
      const clients = row.clients as { name: string; code: string } | null;
      return (
        <span className="text-[#a0a0a0]">
          {clients?.name || "—"}
        </span>
      );
    },
  },
  {
    key: "name",
    label: "Task",
    render: (row: TaskRecord) => (
      <span className="font-medium text-[#f0f0f0]">{String(row.name || "")}</span>
    ),
  },
  {
    key: "assignee",
    label: "Assignee",
    render: (row: TaskRecord) => (
      <span className="text-[#a0a0a0]">{String(row.assignee || "—")}</span>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (row: TaskRecord) => (
      <span className="rounded-full bg-border px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#a0a0a0]">
        {String(row.status || "—")}
      </span>
    ),
  },
  {
    key: "due_date",
    label: "Due Date",
    render: (row: TaskRecord) => {
      const due = row.due_date as string | null;
      return due ? (
        <span className="text-[#a0a0a0]">
          {new Date(due).toLocaleDateString("en-AU", { day: "numeric", month: "short" })}
        </span>
      ) : (
        <span className="text-[#a0a0a0]">—</span>
      );
    },
  },
  {
    key: "days_remaining",
    label: "Days",
    render: (row: TaskRecord) => <DaysCell dueDate={row.due_date as string | null} />,
  },
];

export function TasksView({
  tasks,
  clientOptions,
  assigneeOptions,
  statusOptions,
}: TasksViewProps) {
  const [clientFilter, setClientFilter] = useState(ALL);
  const [assigneeFilter, setAssigneeFilter] = useState(ALL);
  const [statusFilter, setStatusFilter] = useState(ALL);

  const filtered = useMemo(() => {
    return tasks.filter((task) => {
      const clientName = task.clients?.name || "";
      if (clientFilter !== ALL && clientName !== clientFilter) return false;
      if (assigneeFilter !== ALL && task.assignee !== assigneeFilter) return false;
      if (statusFilter !== ALL && task.status !== statusFilter) return false;
      return true;
    });
  }, [tasks, clientFilter, assigneeFilter, statusFilter]);

  const { overdue, upcoming, later, noDueDate } = groupTasksByDueDate(filtered);

  function SectionTable({
    title,
    data,
  }: {
    title: string;
    data: Array<Record<string, unknown>>;
  }) {
    return (
      <div className="rounded-lg border border-[#222] bg-[#111]">
        <div className="border-b border-[#222] px-4 py-3">
          <h3 className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a0a0]">
            {title}
          </h3>
        </div>
        <DataTable
          columns={columns}
          data={data}
          emptyMessage="No tasks in this group"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex items-center gap-3">
        <Select value={clientFilter} onValueChange={setClientFilter}>
          <SelectTrigger className="w-[160px] text-xs border-[#222] bg-[#111]">
            <SelectValue placeholder="All clients" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All clients</SelectItem>
            {clientOptions.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
          <SelectTrigger className="w-[160px] text-xs border-[#222] bg-[#111]">
            <SelectValue placeholder="All assignees" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All assignees</SelectItem>
            {assigneeOptions.map((a) => (
              <SelectItem key={a} value={a}>{a}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px] text-xs border-[#222] bg-[#111]">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All statuses</SelectItem>
            {statusOptions.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {(clientFilter !== ALL || assigneeFilter !== ALL || statusFilter !== ALL) && (
          <button
            className="text-xs text-[#a0a0a0] underline underline-offset-2 hover:text-[#f0f0f0]"
            onClick={() => {
              setClientFilter(ALL);
              setAssigneeFilter(ALL);
              setStatusFilter(ALL);
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Sections */}
      <SectionTable title={`Overdue (${overdue.length})`} data={overdue} />
      <SectionTable title={`Upcoming — next 14 days (${upcoming.length})`} data={upcoming} />
      <SectionTable title={`Later (${later.length})`} data={later} />
      <SectionTable title={`No Due Date (${noDueDate.length})`} data={noDueDate} />
    </div>
  );
}
