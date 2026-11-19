-- The website's contact form, kept for moderation. Personal data of people who
-- wrote in: only what they typed, never an IP address. A row leaves this table
-- by retention (Settings) or an explicit delete, never because of how it was
-- classified.

create table inbox_messages (
  id uuid primary key default gen_random_uuid(),
  reference text not null,
  -- The form's own key: a retried or replayed delivery is the same message.
  idempotency_key text not null unique,
  received_at timestamptz not null default now(),
  source text not null default 'form' check (source in ('form')),
  kind text not null check (kind in ('general', 'project', 'opportunity', 'other')),
  locale text not null check (locale in ('en', 'bg')),
  name text not null,
  email text not null,
  -- What was sent, as validated by the form endpoint. The authoritative original.
  fields jsonb not null,
  body text not null,
  body_sha256 char(64) not null,
  signals jsonb not null default '{}',
  emailed boolean not null default false,
  language text not null default 'und',
  language_confidence real not null default 0,
  language_mixed jsonb not null default '[]',
  category text not null,
  risk_level text not null check (risk_level in ('low', 'medium', 'high', 'critical', 'unknown')),
  -- As first computed, kept beside the current one so a later reclassification
  -- never hides why a message was first held or let through.
  classification_original jsonb not null,
  classification jsonb not null,
  ai_state text not null default 'off' check (ai_state in ('off', 'pending', 'done', 'unavailable')),
  ai_note text,
  status text not null check (status in ('inbox', 'review', 'quarantine', 'spam', 'archived')),
  previous_status text check (previous_status in ('inbox', 'review', 'quarantine', 'spam', 'archived')),
  marked_safe_at timestamptz,
  read_at timestamptz,
  updated_at timestamptz not null default now()
);
create index inbox_messages_status_idx on inbox_messages (status, received_at desc);
create index inbox_messages_body_idx on inbox_messages (body_sha256);
create index inbox_messages_sender_idx on inbox_messages (lower(email), received_at desc);

-- What the sender wrote can be deleted, never rewritten: not by a bug, a model
-- or a DataGrip session.
create function inbox_messages_guard() returns trigger language plpgsql as $$
begin
  if new.id <> old.id or new.reference <> old.reference
     or new.idempotency_key <> old.idempotency_key or new.received_at <> old.received_at
     or new.source <> old.source or new.kind <> old.kind or new.locale <> old.locale
     or new.name <> old.name or new.email <> old.email or new.fields <> old.fields
     or new.body <> old.body or new.body_sha256 <> old.body_sha256
     or new.signals <> old.signals
     or new.classification_original <> old.classification_original then
    raise exception 'a received message is immutable' using errcode = 'restrict_violation';
  end if;
  return new;
end $$;
create trigger inbox_messages_immutable before update on inbox_messages
  for each row execute function inbox_messages_guard();

-- A reading aid. The original above stays authoritative.
create table inbox_translations (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references inbox_messages (id) on delete cascade,
  target_lang text not null check (target_lang in ('bg', 'en')),
  text text not null,
  uncertain boolean not null default false,
  notes jsonb not null default '[]',
  provider text not null,
  model text not null,
  created_at timestamptz not null default now(),
  unique (message_id, target_lang)
);

-- Every automatic routing and every manual decision, in order. Append-only;
-- rows go only with their message.
create table inbox_events (
  id bigint generated always as identity primary key,
  message_id uuid not null references inbox_messages (id) on delete cascade,
  at timestamptz not null default now(),
  actor text not null check (actor in ('system', 'admin')),
  action text not null,
  from_status text,
  to_status text,
  detail jsonb not null default '{}'
);
create index inbox_events_message_idx on inbox_events (message_id, id);

create function inbox_events_guard() returns trigger language plpgsql as $$
begin
  raise exception 'moderation events are append-only' using errcode = 'restrict_violation';
end $$;
create trigger inbox_events_append_only before update on inbox_events
  for each row execute function inbox_events_guard();
