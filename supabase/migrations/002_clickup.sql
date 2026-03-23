create table clickup_list_to_folder (
  list_id text primary key,
  folder_id text not null
);

create table time_entries (
  id text primary key,
  client_id uuid references clients(id) on delete set null,
  team_member text not null,
  duration_ms bigint not null,
  date date not null,
  task_id text,
  task_name text,
  is_running boolean not null default false,
  synced_at timestamptz not null default now()
);

create index idx_time_entries_client_date on time_entries(client_id, date);
create index idx_time_entries_date on time_entries(date);

create table tasks (
  id text primary key,
  client_id uuid references clients(id) on delete set null,
  name text not null,
  status text not null,
  assignee text,
  due_date date,
  list_name text,
  synced_at timestamptz not null default now()
);

create index idx_tasks_client on tasks(client_id);
create index idx_tasks_due_date on tasks(due_date);
