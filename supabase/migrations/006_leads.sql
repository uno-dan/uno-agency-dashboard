create table leads (
  id text primary key,
  client_id uuid not null references clients(id) on delete cascade,
  date date not null,
  lead_type text not null,
  lead_source text,
  lead_medium text,
  quotable boolean,
  synced_at timestamptz not null default now()
);

create index idx_leads_client_date on leads(client_id, date);
