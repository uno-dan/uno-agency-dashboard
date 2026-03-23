import { createServiceClient } from "@/lib/supabase/server";
import { aestDateKey, getCurrentMonthRange } from "@/lib/utils/dates";
import { TEAM_MEMBERS } from "@/lib/utils/constants";

const CLICKUP_BASE = "https://api.clickup.com/api/v2";

async function clickupFetch(path: string) {
  const res = await fetch(`${CLICKUP_BASE}${path}`, {
    headers: { Authorization: process.env.CLICKUP_API_TOKEN! },
  });
  if (!res.ok) throw new Error(`ClickUp API error: ${res.status} ${res.statusText}`);
  return res.json();
}

export function resolveClientId(
  listId: string,
  listToFolder: Record<string, string>,
  folderToClientId: Record<string, string>
): string | null {
  const folderId = listToFolder[listId];
  if (!folderId) return null;
  return folderToClientId[folderId] || null;
}

export function parseTimeEntry(
  raw: Record<string, unknown>,
  memberName: string
): {
  id: string;
  team_member: string;
  duration_ms: number;
  date: string;
  task_id: string | null;
  task_name: string | null;
  is_running: boolean;
  list_id: string | null;
} {
  const duration = Number(raw.duration);
  const startMs = Number(raw.start);
  const isRunning = duration < 0;
  const durationMs = isRunning ? Date.now() - startMs : duration;
  const task = raw.task as Record<string, unknown> | null;
  const taskLocation = raw.task_location as Record<string, unknown> | null;

  return {
    id: raw.id as string,
    team_member: memberName,
    duration_ms: Math.max(durationMs, 0),
    date: aestDateKey(startMs),
    task_id: (task?.id as string) || null,
    task_name: (task?.name as string) || null,
    is_running: isRunning,
    list_id: (taskLocation?.list_id as string) || null,
  };
}

export async function syncClickUp() {
  const supabase = createServiceClient();
  const teamId = process.env.CLICKUP_TEAM_ID!;

  // Load lookup maps
  const { data: listMap } = await supabase
    .from("clickup_list_to_folder")
    .select("list_id, folder_id");
  const listToFolder: Record<string, string> = {};
  for (const row of listMap || []) listToFolder[row.list_id] = row.folder_id;

  const { data: clientRows } = await supabase
    .from("clients")
    .select("id, clickup_folder_id");
  const folderToClientId: Record<string, string> = {};
  for (const c of clientRows || []) {
    if (c.clickup_folder_id) folderToClientId[c.clickup_folder_id] = c.id;
  }

  // Resolve team member IDs
  const teamData = await clickupFetch(`/team/${teamId}`);
  const members: Array<{ id: string; name: string }> = [];
  for (const tm of TEAM_MEMBERS) {
    const match = teamData.team?.members?.find(
      (m: Record<string, unknown>) => {
        const user = m.user as Record<string, string>;
        return (
          user?.username?.toLowerCase() === tm.name.toLowerCase() ||
          user?.email?.toLowerCase() === tm.email.toLowerCase()
        );
      }
    );
    if (match) {
      members.push({ id: (match.user as Record<string, string>).id, name: tm.name });
    }
  }

  // Fetch time entries for current month
  const { start } = getCurrentMonthRange();
  const startMs = new Date(start).getTime();
  const endMs = Date.now();

  const allEntries: Array<Record<string, unknown>> = [];

  await Promise.all(
    members.map(async (member) => {
      try {
        const data = await clickupFetch(
          `/team/${teamId}/time_entries?start_date=${startMs}&end_date=${endMs}&assignee=${member.id}&include_location_names=true`
        );
        for (const entry of data.data || []) {
          allEntries.push({ ...entry, _memberName: member.name });
        }
      } catch (err) {
        console.error(`Error fetching entries for ${member.name}:`, err);
      }
    })
  );

  // Parse and upsert
  const parsed = allEntries.map((e) =>
    parseTimeEntry(e, e._memberName as string)
  );

  let rowsSynced = 0;
  for (const entry of parsed) {
    const clientId = entry.list_id
      ? resolveClientId(entry.list_id, listToFolder, folderToClientId)
      : null;

    const { error } = await supabase.from("time_entries").upsert(
      {
        id: entry.id,
        client_id: clientId,
        team_member: entry.team_member,
        duration_ms: entry.duration_ms,
        date: entry.date,
        task_id: entry.task_id,
        task_name: entry.task_name,
        is_running: entry.is_running,
        synced_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    if (!error) rowsSynced++;
  }

  // Also sync tasks
  const taskStatuses = ["to do", "in progress", "review", "planning"];
  const allTasks: Array<Record<string, unknown>> = [];

  for (const status of taskStatuses) {
    try {
      const data = await clickupFetch(
        `/team/${teamId}/task?statuses[]=${encodeURIComponent(status)}&include_closed=false&subtasks=true&page=0`
      );
      for (const task of data.tasks || []) {
        allTasks.push(task);
      }
    } catch (err) {
      console.error(`Error fetching tasks (${status}):`, err);
    }
  }

  // Deduplicate by task ID
  const taskMap = new Map<string, Record<string, unknown>>();
  for (const task of allTasks) taskMap.set(task.id as string, task);

  for (const task of taskMap.values()) {
    const listId = (task.list as Record<string, string>)?.id;
    const clientId = listId
      ? resolveClientId(listId, listToFolder, folderToClientId)
      : null;

    const assignees = task.assignees as Array<Record<string, string>> | undefined;
    const assignee = assignees?.[0]?.username || null;
    const dueDate = task.due_date ? new Date(Number(task.due_date)).toISOString().slice(0, 10) : null;

    await supabase.from("tasks").upsert(
      {
        id: task.id as string,
        client_id: clientId,
        name: task.name as string,
        status: ((task.status as Record<string, string>)?.status || "unknown").toLowerCase(),
        assignee,
        due_date: dueDate,
        list_name: (task.list as Record<string, string>)?.name || null,
        synced_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );
    rowsSynced++;
  }

  return rowsSynced;
}
