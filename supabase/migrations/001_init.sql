-- TOP & FLOP — Schema oficial no Supabase (PostgreSQL)
-- Execute este arquivo no SQL Editor do seu projeto Supabase ou via CLI.

create extension if not exists "pgcrypto";

-- 1. Jogadores recorrentes do grupo
create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  avatar_id text not null,
  color_hex text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists players_name_lower_idx
  on public.players (lower(trim(name)));

-- 2. Banco de temas (oficiais + customizados)
create table if not exists public.themes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Dia a Dia',
  is_custom boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create unique index if not exists themes_title_lower_idx
  on public.themes (lower(trim(title)));

-- 3. Partidas
create table if not exists public.matches (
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
create table if not exists public.match_players (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  score integer not null default 0,
  best_count integer not null default 0,
  worst_count integer not null default 0,
  display_order integer not null default 0,
  unique (match_id, player_id)
);

create index if not exists match_players_match_idx on public.match_players (match_id);

-- 5. Histórico de rodadas
create table if not exists public.rounds (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  round_number integer not null,
  theme_id uuid references public.themes(id) on delete set null,
  theme_title text not null,
  letter text not null,
  best_player_id uuid references public.players(id) on delete set null,
  worst_player_id uuid references public.players(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (match_id, round_number)
);

create index if not exists rounds_match_idx on public.rounds (match_id);

-- Row Level Security (acesso rápido sem login obrigatório para uso como Mestre de Cerimônias na festa)
alter table public.players enable row level security;
alter table public.themes enable row level security;
alter table public.matches enable row level security;
alter table public.match_players enable row level security;
alter table public.rounds enable row level security;

drop policy if exists "Public full access players" on public.players;
create policy "Public full access players" on public.players for all to anon, authenticated using (true) with check (true);

drop policy if exists "Public full access themes" on public.themes;
create policy "Public full access themes" on public.themes for all to anon, authenticated using (true) with check (true);

drop policy if exists "Public full access matches" on public.matches;
create policy "Public full access matches" on public.matches for all to anon, authenticated using (true) with check (true);

drop policy if exists "Public full access match_players" on public.match_players;
create policy "Public full access match_players" on public.match_players for all to anon, authenticated using (true) with check (true);

drop policy if exists "Public full access rounds" on public.rounds;
create policy "Public full access rounds" on public.rounds for all to anon, authenticated using (true) with check (true);

-- Seed inicial: ~100 temas variados em Português (idempotente)
insert into public.themes (title, category, is_custom, is_active) values
  -- Comidas & Bebidas
  ('Melhores comidas', 'Comidas & Bebidas', false, true),
  ('Melhores sobremesas', 'Comidas & Bebidas', false, true),
  ('Piores sabores de pizza', 'Comidas & Bebidas', false, true),
  ('Melhores bebidas de rolê', 'Comidas & Bebidas', false, true),
  ('Frutas que todo mundo gosta', 'Comidas & Bebidas', false, true),
  ('Comidas de festa junina', 'Comidas & Bebidas', false, true),
  ('Salgadinhos de festa', 'Comidas & Bebidas', false, true),
  ('Melhores sabores de sorvete', 'Comidas & Bebidas', false, true),
  ('Coisas que vão no churrasco', 'Comidas & Bebidas', false, true),
  ('Ingredientes de hambúrguer perfeito', 'Comidas & Bebidas', false, true),
  ('Comidas de ressaca', 'Comidas & Bebidas', false, true),
  ('Doces de infância', 'Comidas & Bebidas', false, true),
  ('Pratos típicos brasileiros', 'Comidas & Bebidas', false, true),
  ('Coisas que não combinam no açaí', 'Comidas & Bebidas', false, true),
  ('Melhores lanches da madrugada', 'Comidas & Bebidas', false, true),
  ('Bebidas sem álcool', 'Comidas & Bebidas', false, true),
  ('Coisas que têm gosto estranho', 'Comidas & Bebidas', false, true),
  ('Melhores recheios de pastel', 'Comidas & Bebidas', false, true),

  -- Cultura Pop
  ('Melhores filmes de todos os tempos', 'Cultura Pop', false, true),
  ('Melhores séries para maratonar', 'Cultura Pop', false, true),
  ('Desenhos animados nostálgicos', 'Cultura Pop', false, true),
  ('Melhores personagens de videogame', 'Cultura Pop', false, true),
  ('Super-heróis ou vilões icônicos', 'Cultura Pop', false, true),
  ('Cantores ou bandas famosas', 'Cultura Pop', false, true),
  ('Músicas que todo mundo sabe cantar', 'Cultura Pop', false, true),
  ('Atores ou atrizes famosos', 'Cultura Pop', false, true),
  ('Memes históricos da internet', 'Cultura Pop', false, true),
  ('Canais do YouTube ou streamers', 'Cultura Pop', false, true),
  ('Novelas marcantes', 'Cultura Pop', false, true),
  ('Animes que todo mundo conhece', 'Cultura Pop', false, true),
  ('Jogos de videogame viciantes', 'Cultura Pop', false, true),
  ('Vilões que têm razão', 'Cultura Pop', false, true),
  ('Programas de TV clássicos', 'Cultura Pop', false, true),
  ('Filmes de terror famosos', 'Cultura Pop', false, true),
  ('Jogos de tabuleiro ou cartas', 'Cultura Pop', false, true),
  ('Clássicos do funk ou sertanejo', 'Cultura Pop', false, true),

  -- Dia a Dia
  ('Objetos que você leva para a praia', 'Dia a Dia', false, true),
  ('Coisas que você encontra na mochila', 'Dia a Dia', false, true),
  ('Presentes ruins de amigo secreto', 'Dia a Dia', false, true),
  ('Desculpas para chegar atrasado', 'Dia a Dia', false, true),
  ('Profissões difíceis', 'Dia a Dia', false, true),
  ('Marcas famosas', 'Dia a Dia', false, true),
  ('Aplicativos que você usa todo dia', 'Dia a Dia', false, true),
  ('Coisas que dão muita raiva no trânsito', 'Dia a Dia', false, true),
  ('Coisas que existem no banheiro', 'Dia a Dia', false, true),
  ('Esportes olímpicos ou populares', 'Dia a Dia', false, true),
  ('Animais de estimação ou selvagens', 'Dia a Dia', false, true),
  ('Coisas que quebram fácil', 'Dia a Dia', false, true),
  ('Tarefas domésticas chatas', 'Dia a Dia', false, true),
  ('Coisas que sempre somem em casa', 'Dia a Dia', false, true),
  ('Roupas ou acessórios de estilo', 'Dia a Dia', false, true),
  ('Gastos inúteis de fim de mês', 'Dia a Dia', false, true),
  ('Coisas que você compra no mercado', 'Dia a Dia', false, true),
  ('Motivos para não ir trabalhar', 'Dia a Dia', false, true),

  -- Caos & Zoeira
  ('Coisas estranhas de falar num primeiro encontro', 'Caos & Zoeira', false, true),
  ('Piores lugares para encontrar um ex', 'Caos & Zoeira', false, true),
  ('Coisas que não se deve falar para a sogra', 'Caos & Zoeira', false, true),
  ('Superpoderes inúteis', 'Caos & Zoeira', false, true),
  ('Coisas para fazer se ficar milionário hoje', 'Caos & Zoeira', false, true),
  ('Motivos idiotas para ser preso', 'Caos & Zoeira', false, true),
  ('Nomes ruins para dar a um filho', 'Caos & Zoeira', false, true),
  ('Coisas que só acontecem de madrugada', 'Caos & Zoeira', false, true),
  ('Armas improvisadas num apocalipse zumbi', 'Caos & Zoeira', false, true),
  ('Sinais de que o rolê deu errado', 'Caos & Zoeira', false, true),
  ('Mentiras que todo mundo já contou', 'Caos & Zoeira', false, true),
  ('Coisas vergonhosas que você já fez bêbado', 'Caos & Zoeira', false, true),
  ('Piores tatuagens possíveis', 'Caos & Zoeira', false, true),
  ('Coisas que parecem ilegais mas não são', 'Caos & Zoeira', false, true),
  ('Gírias ou palavrões criativos', 'Caos & Zoeira', false, true),
  ('Coisas que falam no grupo da família', 'Caos & Zoeira', false, true),
  ('Hobbies de gente rica', 'Caos & Zoeira', false, true),
  ('Coisas que dão muito medo sem motivo', 'Caos & Zoeira', false, true),

  -- Lugares & Mundo
  ('Países para viajar nas férias', 'Lugares & Mundo', false, true),
  ('Cidades brasileiras famosas', 'Lugares & Mundo', false, true),
  ('Lugares péssimos para ir num domingo', 'Lugares & Mundo', false, true),
  ('Pontos turísticos famosos', 'Lugares & Mundo', false, true),
  ('Lugares barulhentos', 'Lugares & Mundo', false, true),
  ('Lugares onde ninguém quer estar', 'Lugares & Mundo', false, true),
  ('Bairros ou estados brasileiros', 'Lugares & Mundo', false, true),
  ('Lugares românticos (ou nem tanto)', 'Lugares & Mundo', false, true),
  ('Coisas que existem no espaço sideral', 'Lugares & Mundo', false, true),
  ('Meios de transporte', 'Lugares & Mundo', false, true),
  ('Lugares que têm cheiro forte', 'Lugares & Mundo', false, true),
  ('Tipos de festa ou evento', 'Lugares & Mundo', false, true),
  ('Coisas que tem no shopping', 'Lugares & Mundo', false, true),
  ('Lugares clássicos de viagem escolar', 'Lugares & Mundo', false, true),
  ('Personalidades históricas famosas', 'Lugares & Mundo', false, true),
  ('Instrumentos musicais', 'Lugares & Mundo', false, true),
  ('Cores ou tonalidades específicas', 'Lugares & Mundo', false, true),
  ('Coisas que têm na escola ou faculdade', 'Lugares & Mundo', false, true)
on conflict do nothing;
