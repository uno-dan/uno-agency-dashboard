create table search_performance (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  date date not null,
  query text not null,
  page text not null,
  clicks integer not null default 0,
  impressions integer not null default 0,
  ctr real not null default 0,
  position real not null default 0,
  unique (client_id, date, query, page)
);

create index idx_search_perf_client_date on search_performance(client_id, date);
