-- TOP & FLOP — Schema oficial no Supabase (PostgreSQL)
-- Execute este arquivo no SQL Editor do seu projeto Supabase ou via CLI.

create extension if not exists "pgcrypto";

-- 1. Jogadores recorrentes do grupo
create table if not exists public.tf_players (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  avatar_id text not null,
  color_hex text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists tf_players_name_lower_idx
  on public.tf_players (lower(trim(name)));

-- 2. Banco de temas (oficiais + customizados)
create table if not exists public.tf_themes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Geral',
  is_custom boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create unique index if not exists tf_themes_title_lower_idx
  on public.tf_themes (lower(trim(title)));

-- 3. Partidas
create table if not exists public.tf_matches (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'in_progress' check (status in ('in_progress', 'finished')),
  total_rounds integer not null default 10,
  timer_seconds integer not null default 10,
  allowed_letters text[] not null,
  selected_categories text[] not null,
  current_round integer not null default 1,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);

-- 4. Participantes e pontuação em cada partida
create table if not exists public.tf_match_players (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.tf_matches(id) on delete cascade,
  player_id uuid not null references public.tf_players(id) on delete cascade,
  score integer not null default 0,
  best_count integer not null default 0,
  worst_count integer not null default 0,
  display_order integer not null default 0,
  unique (match_id, player_id)
);

create index if not exists tf_match_players_match_idx on public.tf_match_players (match_id);

-- 5. Histórico de rodadas
create table if not exists public.tf_rounds (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.tf_matches(id) on delete cascade,
  round_number integer not null,
  theme_id uuid references public.tf_themes(id) on delete set null,
  theme_title text not null,
  letter text not null,
  best_player_id uuid references public.tf_players(id) on delete set null,
  worst_player_id uuid references public.tf_players(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (match_id, round_number)
);

create index if not exists tf_rounds_match_idx on public.tf_rounds (match_id);


-- Permissões de tabela para PostgREST (anon / authenticated)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table
  public.tf_players,
  public.tf_themes,
  public.tf_matches,
  public.tf_match_players,
  public.tf_rounds
to anon, authenticated;

-- Row Level Security (acesso rápido sem login obrigatório para uso como Mestre de Cerimônias na festa)
alter table public.tf_players enable row level security;
alter table public.tf_themes enable row level security;
alter table public.tf_matches enable row level security;
alter table public.tf_match_players enable row level security;
alter table public.tf_rounds enable row level security;

drop policy if exists "Public full access tf_players" on public.tf_players;
create policy "Public full access tf_players" on public.tf_players for all to anon, authenticated using (true) with check (true);

drop policy if exists "Public full access tf_themes" on public.tf_themes;
create policy "Public full access tf_themes" on public.tf_themes for all to anon, authenticated using (true) with check (true);

drop policy if exists "Public full access tf_matches" on public.tf_matches;
create policy "Public full access tf_matches" on public.tf_matches for all to anon, authenticated using (true) with check (true);

drop policy if exists "Public full access tf_match_players" on public.tf_match_players;
create policy "Public full access tf_match_players" on public.tf_match_players for all to anon, authenticated using (true) with check (true);

drop policy if exists "Public full access tf_rounds" on public.tf_rounds;
create policy "Public full access tf_rounds" on public.tf_rounds for all to anon, authenticated using (true) with check (true);

-- Seed inicial: 111 temas gerais e rápidos em Português (idempotente)
insert into public.tf_themes (title, category, is_custom, is_active) values
  ('Filmes', 'Geral', false, true),
  ('Filmes de animação', 'Geral', false, true),
  ('Filmes de comédia', 'Geral', false, true),
  ('Filmes de terror', 'Geral', false, true),
  ('Filmes de ação', 'Geral', false, true),
  ('Séries', 'Geral', false, true),
  ('Animes', 'Geral', false, true),
  ('Desenhos animados', 'Geral', false, true),
  ('Novelas', 'Geral', false, true),
  ('Programas de TV', 'Geral', false, true),
  ('Jogos de videogame', 'Geral', false, true),
  ('Jogos de tabuleiro ou cartas', 'Geral', false, true),
  ('Personagens famosos', 'Geral', false, true),
  ('Super-heróis', 'Geral', false, true),
  ('Vilões', 'Geral', false, true),
  ('Cantores ou cantoras', 'Geral', false, true),
  ('Bandas', 'Geral', false, true),
  ('Músicas famosas', 'Geral', false, true),
  ('Atores ou atrizes', 'Geral', false, true),
  ('Youtubers ou streamers', 'Geral', false, true),
  ('Celebridades brasileiras', 'Geral', false, true),
  ('Estilos musicais', 'Geral', false, true),
  ('Livros famosos', 'Geral', false, true),
  ('Memes da internet', 'Geral', false, true),
  ('Comidas', 'Geral', false, true),
  ('Sobremesas', 'Geral', false, true),
  ('Doces', 'Geral', false, true),
  ('Frutas', 'Geral', false, true),
  ('Bebidas', 'Geral', false, true),
  ('Drinks ou coquetéis', 'Geral', false, true),
  ('Sabores de pizza', 'Geral', false, true),
  ('Sabores de sorvete', 'Geral', false, true),
  ('Sabores de bolo', 'Geral', false, true),
  ('Salgadinhos', 'Geral', false, true),
  ('Comidas de churrasco', 'Geral', false, true),
  ('Lanches ou fast food', 'Geral', false, true),
  ('Pratos típicos brasileiros', 'Geral', false, true),
  ('Temperos ou molhos', 'Geral', false, true),
  ('Queijos', 'Geral', false, true),
  ('Comidas de café da manhã', 'Geral', false, true),
  ('Comidas de festa junina', 'Geral', false, true),
  ('Países', 'Geral', false, true),
  ('Cidades', 'Geral', false, true),
  ('Estados brasileiros', 'Geral', false, true),
  ('Capitais do mundo', 'Geral', false, true),
  ('Praias ou ilhas', 'Geral', false, true),
  ('Lugares para viajar', 'Geral', false, true),
  ('Pontos turísticos', 'Geral', false, true),
  ('Lugares da cidade', 'Geral', false, true),
  ('Lugares para um primeiro encontro', 'Geral', false, true),
  ('Lugares onde ninguém quer estar', 'Geral', false, true),
  ('Coisas da praia', 'Geral', false, true),
  ('Coisas de shopping', 'Geral', false, true),
  ('Coisas da escola ou faculdade', 'Geral', false, true),
  ('Coisas de hospital', 'Geral', false, true),
  ('Coisas de aeroporto', 'Geral', false, true),
  ('Animais', 'Geral', false, true),
  ('Animais marinhos', 'Geral', false, true),
  ('Raças de cachorro', 'Geral', false, true),
  ('Flores ou plantas', 'Geral', false, true),
  ('Esportes', 'Geral', false, true),
  ('Times de futebol', 'Geral', false, true),
  ('Jogadores de futebol', 'Geral', false, true),
  ('Profissões', 'Geral', false, true),
  ('Marcas famosas', 'Geral', false, true),
  ('Marcas de carro', 'Geral', false, true),
  ('Aplicativos de celular', 'Geral', false, true),
  ('Redes sociais ou sites', 'Geral', false, true),
  ('Roupas ou acessórios', 'Geral', false, true),
  ('Calçados', 'Geral', false, true),
  ('Objetos da casa', 'Geral', false, true),
  ('Móveis', 'Geral', false, true),
  ('Coisas da cozinha', 'Geral', false, true),
  ('Coisas do quarto', 'Geral', false, true),
  ('Coisas do banheiro', 'Geral', false, true),
  ('Coisas de escritório', 'Geral', false, true),
  ('Coisas da mochila', 'Geral', false, true),
  ('Eletrodomésticos', 'Geral', false, true),
  ('Ferramentas', 'Geral', false, true),
  ('Meios de transporte', 'Geral', false, true),
  ('Instrumentos musicais', 'Geral', false, true),
  ('Brinquedos', 'Geral', false, true),
  ('Cores', 'Geral', false, true),
  ('Partes do corpo humano', 'Geral', false, true),
  ('Remédios ou itens de farmácia', 'Geral', false, true),
  ('Nomes de homem', 'Geral', false, true),
  ('Nomes de mulher', 'Geral', false, true),
  ('Apelidos', 'Geral', false, true),
  ('Nomes de cachorro ou gato', 'Geral', false, true),
  ('Palavrões ou gírias', 'Geral', false, true),
  ('Presentes de aniversário', 'Geral', false, true),
  ('Presentes ruins de amigo secreto', 'Geral', false, true),
  ('Desculpas para chegar atrasado', 'Geral', false, true),
  ('Motivos para faltar no trabalho', 'Geral', false, true),
  ('Motivos para comemorar', 'Geral', false, true),
  ('Motivos de briga', 'Geral', false, true),
  ('Mentiras que todo mundo conta', 'Geral', false, true),
  ('Coisas que dão medo', 'Geral', false, true),
  ('Coisas que dão raiva', 'Geral', false, true),
  ('Coisas que dão sono', 'Geral', false, true),
  ('Coisas caras', 'Geral', false, true),
  ('Coisas que quebram fácil', 'Geral', false, true),
  ('Coisas que somem em casa', 'Geral', false, true),
  ('Superpoderes', 'Geral', false, true),
  ('Fantasias de Carnaval ou Halloween', 'Geral', false, true),
  ('Coisas para fazer se ficar rico', 'Geral', false, true),
  ('Coisas para levar numa ilha deserta', 'Geral', false, true),
  ('Coisas que acontecem em festa', 'Geral', false, true),
  ('Coisas que existem no espaço', 'Geral', false, true),
  ('Idiomas', 'Geral', false, true),
  ('Meses ou feriados', 'Geral', false, true)
on conflict do nothing;
