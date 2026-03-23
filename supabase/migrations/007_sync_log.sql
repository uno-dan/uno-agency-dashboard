create table sync_log (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  client_id uuid references clients(id) on delete set null,
  status text not null,
  error_message text,
  rows_synced integer not null default 0,
  started_at timestamptz not null default now(),
  completed_at timestamptz
);

create index idx_sync_log_source on sync_log(source, started_at desc);
