# TOP & FLOP — Party Game

Party game presencial estilo *Mestre de Cerimônias* em dispositivo único, com estética **doodle / caderno quadriculado** e persistência oficial no **Supabase (PostgreSQL)**.

## Como funciona o jogo

1. **Montar Mesa:** Um único operador digita os nomes dos jogadores; o app atribui automaticamente ícones pop doodle e cores exclusivas (ou permite puxar jogadores salvos de partidas anteriores).
2. **Sorteio:** Em cada rodada, o jogo sorteia aleatoriamente um **Tema** e uma **Letra** sem repetir combinações.
3. **Cronômetro:** O tempo dispara (ex.: `10s`) e todos falam em voz alta sem ordem fixa, **sem poder repetir** o que alguém já disse.
4. **Julgamento na Mesa:** O grupo debate na vida real quem mandou a **Melhor (+1 ponto)** e quem mandou a **Pior (-1 ponto)** resposta; os demais ficam com `0`.
5. **Pódio Animado em 2 Atos:** Ao final das rodadas, o app revela o **Pódio dos Melhores** com confetes e dá um holofote especial ao **Rei do Flop** (Troféu Abacaxi).

## Stack & Arquitetura

- **Frontend:** React + TypeScript + Vite + CSS Doodle Design System (`src/styles/doodle.css`)
- **Áudio:** Web Audio API procedural (`src/audio/soundEngine.ts`)
- **Banco de Dados:** Supabase PostgreSQL (`supabase/migrations/001_init.sql`) com fallback automático em `localStorage` caso ainda não conectado.

## Configurando o Supabase

1. Crie um projeto no [Supabase](https://supabase.com).
2. No **SQL Editor** do Supabase, execute o conteúdo completo de [`supabase/migrations/001_init.sql`](./supabase/migrations/001_init.sql) para criar as tabelas (`players`, `themes`, `matches`, `match_players`, `rounds`), políticas RLS e os ~90 temas iniciais.
3. Copie `.env.example` para `.env` e preencha:
   ```env
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-anon-publica
   ```
   *(Você também pode colar a URL e a Anon Key diretamente pelo botão **Modo Local (Conectar DB)** no topo da interface.)*

## Rodando localmente

```bash
npm install
npm run dev
```
