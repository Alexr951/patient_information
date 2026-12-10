create type public.patient_status as enum ('inquiry', 'onboarding', 'active', 'churned');

create type public.us_state as enum (
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FL',
  'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME',
  'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH',
  'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI',
  'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI',
  'WY'
);

create table public.patients (
  id uuid primary key default gen_random_uuid(),
  first_name text not null
    constraint patients_first_name_trimmed check (first_name !~ '^\s|\s$')
    constraint patients_first_name_length check (char_length(first_name) between 1 and 100),
  middle_name text
    constraint patients_middle_name_trimmed check (middle_name !~ '^\s|\s$')
    constraint patients_middle_name_length check (char_length(middle_name) between 1 and 100),
  last_name text not null
    constraint patients_last_name_trimmed check (last_name !~ '^\s|\s$')
    constraint patients_last_name_length check (char_length(last_name) between 1 and 100),
  date_of_birth date not null
    constraint patients_date_of_birth_not_before_1900 check (date_of_birth >= '1900-01-01')
    constraint patients_date_of_birth_not_future check (date_of_birth <= (now() at time zone 'Pacific/Kiritimati')::date),
  status public.patient_status not null,
  street_address text not null
    constraint patients_street_address_trimmed check (street_address !~ '^\s|\s$')
    constraint patients_street_address_length check (char_length(street_address) between 1 and 200),
  city text not null
    constraint patients_city_trimmed check (city !~ '^\s|\s$')
    constraint patients_city_length check (char_length(city) between 1 and 100),
  state public.us_state not null,
  postal_code text not null
    constraint patients_postal_code_format check (postal_code ~ '^\d{5}(-\d{4})?$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger patients_set_updated_at
before update on public.patients
for each row execute function public.set_updated_at();

alter table public.patients enable row level security;

create policy patients_anon_select on public.patients
for select to anon using (true);

create policy patients_anon_insert on public.patients
for insert to anon with check (true);

create policy patients_anon_update on public.patients
for update to anon using (true) with check (true);

create policy patients_anon_delete on public.patients
for delete to anon using (true);

revoke truncate on public.patients from anon, authenticated;
