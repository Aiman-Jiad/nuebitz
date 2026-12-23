create table public.categories (id bigint generated always as identity primary key, name text not null unique);
create table public.entries (
  id text primary key, kind text not null check (kind in ('concept','command')),
  slug text not null check (slug ~ '^[a-z0-9-]+$'), title text not null, summary text not null,
  category_id bigint not null references public.categories, tags text[] not null default '{}',
  position int not null default 0, status text not null default 'draft' check (status in ('draft','published')),
  check (id = kind || '/' || slug), unique (id, kind));
create table public.concepts (
  id text primary key, kind text not null default 'concept' check (kind='concept'),
  analogy text not null, analogy_limits text not null, deep_dive text[] not null,
  security_relevance text not null, mistakes text[] not null default '{}',
  foreign key (id,kind) references public.entries (id,kind) on delete cascade);
create table public.commands (
  id text primary key, kind text not null default 'command' check (kind='command'),
  when_to_use text not null, syntax text not null, builder_args text not null default '', gotchas text[] not null default '{}',
  foreign key (id,kind) references public.entries (id,kind) on delete cascade);
create table public.flags (
  command_id text references public.commands on delete cascade, position int, flag text not null, long_flag text not null default '',
  type text not null check (type in ('boolean','number')), plain_meaning text not null, example_snippet text not null,
  conflicts text[] not null default '{}', primary key (command_id,position), unique (command_id,flag));
create table public.examples (
  command_id text references public.commands on delete cascade, position int, title text not null, command text not null,
  output text not null, breakdown text[] not null default '{}', primary key (command_id,position));
create table public.refs (
  entry_id text references public.entries on delete cascade, position int, title text not null,
  url text not null check (url ~ '^https://'), primary key (entry_id,position));
create table public.links (
  from_id text constraint links_from references public.entries on delete cascade,
  to_id text constraint links_to references public.entries on delete cascade,
  position int not null default 0, primary key (from_id,to_id), check (from_id<>to_id));
create table public.quick_tables (
  id text primary key, kind text not null check (kind in ('glossary','comparison')), title text not null,
  columns text[] not null, rows jsonb not null check (jsonb_typeof(rows)='array'),
  position int not null default 0, status text not null default 'draft' check (status in ('draft','published')));
create table public.table_links (
  table_id text references public.quick_tables on delete cascade, entry_id text references public.entries on delete cascade,
  position int not null default 0, primary key (table_id,entry_id));

do $$ declare t text; begin
  foreach t in array array['categories','entries','concepts','commands','flags','examples','refs','links','quick_tables','table_links'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;
-- Read-only policies. No write policies exist, so visitors cannot write.
create policy read on public.categories for select using (true);
create policy read on public.entries for select using (status='published');
create policy read on public.quick_tables for select using (status='published');
create policy read on public.concepts for select using (exists(select 1 from public.entries e where e.id=concepts.id and e.status='published'));
create policy read on public.commands for select using (exists(select 1 from public.entries e where e.id=commands.id and e.status='published'));
create policy read on public.flags for select using (exists(select 1 from public.entries e where e.id=flags.command_id and e.status='published'));
create policy read on public.examples for select using (exists(select 1 from public.entries e where e.id=examples.command_id and e.status='published'));
create policy read on public.refs for select using (exists(select 1 from public.entries e where e.id=refs.entry_id and e.status='published'));
create policy read on public.links for select using (exists(select 1 from public.entries e where e.id=links.from_id and e.status='published') and exists(select 1 from public.entries e where e.id=links.to_id and e.status='published'));
create policy read on public.table_links for select using (exists(select 1 from public.quick_tables q where q.id=table_id and q.status='published') and exists(select 1 from public.entries e where e.id=entry_id and e.status='published'));
