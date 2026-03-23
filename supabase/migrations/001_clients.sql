create table clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  monthly_retainer_aud integer not null default 0,
  website_url text,
  website_platform text,
  clickup_folder_id text,
  gsc_property text,
  ga4_property_id text,
  google_ads_customer_id text,
  whatconverts_account_id text,
  whatconverts_profile_id text,
  services_active text[] not null default '{}',
  billing_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  name text not null,
  value_aud integer,
  budgeted_hours numeric(6,1),
  start_date date,
  end_date date,
  clickup_list_ids text[] not null default '{}'
);

create unique index idx_projects_client_name on projects(client_id, name);
create index idx_projects_client on projects(client_id);
