create table analytics_traffic (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  date date not null,
  channel text not null,
  sessions integer not null default 0,
  users integer not null default 0,
  new_users integer not null default 0,
  conversions integer not null default 0,
  bounce_rate real,
  unique (client_id, date, channel)
);

create index idx_analytics_client_date on analytics_traffic(client_id, date);
