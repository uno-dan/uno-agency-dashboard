create table ads_campaigns (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  date date not null,
  campaign_name text not null,
  campaign_id text not null,
  impressions integer not null default 0,
  clicks integer not null default 0,
  cost_micros bigint not null default 0,
  conversions real not null default 0,
  conversion_value real,
  unique (client_id, date, campaign_id)
);

create index idx_ads_client_date on ads_campaigns(client_id, date);
