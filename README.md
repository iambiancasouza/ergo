# Ergo ∴
<sub>[itsergo.vercel.app](https://itsergo.vercel.app)</sub>


Treino de raciocínio lógico para provas de processos seletivos: questões cronometradas, revisão espaçada das questões erradas e acompanhamento do desempenho por tema.

O nome vem do latim *ergo*, "portanto", o ∴ das conclusões.

![Telas do Ergo: Início no computador, os cards de apresentação, as telas do celular e a Dica do dia](.github/ergoPreview.png)

## O que o app faz

- **Treino do dia:** 10 questões montadas para você todos os dias. Primeiro vêm as revisões vencidas, depois as inéditas do tema em que você está mais fraco, e por fim as dos outros temas.
- **Treino por tema:** escolha um dos 11 temas, ou sorteie um na roleta.
- **Questões cronometradas:** cinco alternativas e um cronômetro com meta de tempo (você escolhe entre 45 s e 3 min). Depois de responder, aparece a explicação.
- **Revisão espaçada:** a questão errada volta no dia seguinte, e cada acerto adia a próxima revisão (1, 3, 7, 14 e 30 dias).
- **Resultado:** acertos, tempo médio e o tempo de cada questão, com a correção de cada uma.
- **Placar:** acerto da semana, evolução e acerto por tema, com o tema que merece mais atenção.
- **Sequência:** a chama conta os dias seguidos de treino, e a semana mostra os dias em que você treinou.
- **Dica do dia:** um atalho ou conceito novo por dia, que pode ser salvo e revisto no Perfil.
- **O Ergo:** um mascote que se apresenta na primeira visita e comenta o seu progresso.

São 440 questões originais, 40 por tema, e 100 dicas.

## Temas

Proposições e conectivos · Argumentação e silogismos · Verdade e mentira · Associação lógica · Sequências numéricas · Sequências de letras · Palavras e analogias · Sequências de figuras · Problemas com frações · Porcentagem · Probabilidade

## Por dentro

| Parte | Escolha |
| --- | --- |
| Front | Next.js (App Router), React, TypeScript estrito, Tailwind CSS |
| Animações | Framer Motion |
| Banco, login e autorização | Supabase (Postgres, Auth com e-mail e Google, Row Level Security) |
| Gravações | Server Actions do Next.js, com entrada validada por Zod |
| Testes | Vitest nas regras de negócio |
| Deploy | Vercel |

Alguns pontos do projeto:

- **Regras de negócio isoladas:** revisão espaçada, montagem do treino do dia, estatísticas e sequência são funções puras em `src/lib`, sem React nem banco, todas com testes.
- **Segurança no banco:** toda tabela tem RLS. Cada pessoa só lê e grava as próprias respostas, e as Server Actions identificam o usuário pela sessão no servidor, nunca por um id enviado pelo navegador.
- **Datas no fuso de cada pessoa:** os dias são contados no fuso do perfil, então a sequência e o treino do dia viram à meia-noite local.
- **Responsivo:** uma coluna com barra inferior no celular, duas colunas no tablet e menu lateral no computador.
- **PWA:** dá para instalar na tela inicial. O service worker serve uma página de reserva quando não há internet.
- **Acessibilidade:** áreas de toque de 44 px, contraste mínimo de 4,5:1, zoom liberado e respeito ao "reduzir movimento" do sistema.

## Rodar localmente

Requisitos: [Bun](https://bun.sh) e um projeto no [Supabase](https://supabase.com).

```bash
bun install
cp .env.example .env.local   # preencha com a URL e a chave publicável do Supabase
```

Crie as tabelas e carregue as questões:

```bash
bunx supabase link --project-ref <id-do-projeto>
bunx supabase db push                                  # aplica as migrações de supabase/migrations
bun run seed                                           # valida as questões e gera supabase/seed.sql
bunx supabase db query --remote --file supabase/seed.sql
```

Para o login com Google, ative o provedor Google em Authentication → Providers no painel do Supabase.

Depois é só subir o app em `http://localhost:3000`:

```bash
bun run dev
```

## Scripts

| Comando | O que faz |
| --- | --- |
| `bun run dev` | Servidor de desenvolvimento |
| `bun run build` | Build de produção |
| `bun run typecheck` | Checagem de tipos do TypeScript |
| `bun run lint` | ESLint |
| `bun run test` | Testes com Vitest (use `bun run test`, não `bun test`) |
| `bun run seed` | Valida as questões de `content/questions` e gera o seed |
| `bun run dbTypes` | Gera os tipos do banco em `src/types/database.types.ts` |

## Estrutura

```text
content/questions/   questões (JSON por tema), validadas por Zod
content/tips/        dicas do dia
supabase/migrations/ esquema do banco, policies de RLS e funções
src/app/             rotas e Server Actions (src/app/actions)
src/components/      componentes por assunto (home, training, scoreboard, ...)
src/hooks/           estado das telas (treino em andamento, cronômetro)
src/lib/             regras de negócio puras, com os testes ao lado
src/services/        leituras no Supabase
public/              ícones, service worker e página offline
```

## Conteúdo

Todas as questões e dicas foram escritas para o Ergo, nenhuma foi copiada de bancas, sites ou livros. Cada questão tem enunciado, cinco alternativas, gabarito, explicação e dificuldade (1 a 3). O seed rejeita arquivos inválidos e questões repetidas.

## Licença

- **Código:** [MIT](LICENSE). Pode usar, copiar e modificar, mantendo o aviso de copyright.
- **Questões, dicas, mascote, ícones e logo:** todos os direitos reservados. Pode ver e usar para rodar o projeto, mas não copiar, redistribuir, criar derivados ou usar comercialmente. Veja [LICENSE-CONTENT.md](LICENSE-CONTENT.md).
