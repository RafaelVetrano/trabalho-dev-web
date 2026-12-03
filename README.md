# ALUNOS:
  Rafael Vetrano Cairo - 841382
  Guilherme Pazoti Neto - 841631



# API – Gerenciamento de Eventos Acadêmicos

Backend em **Node.js + Express** que expõe a tabela `eventos` do **Supabase (PostgreSQL)**. Hospedado no **Render**.

URL pública da API: https://eight41382-841631-eventos-academicos-api.onrender.com

## Rotas

| Método | Rota       | Descrição                                  |
|--------|------------|--------------------------------------------|
| GET    | `/`        | Status da API                              |
| GET    | `/eventos` | Lista os eventos (ordem de cadastro)       |
| POST   | `/eventos` | Cadastra um evento                         |

Corpo do `POST /eventos`:

```json
{
  "titulo": "Semana da Engenharia",
  "descricao": "Palestras e atividades",
  "data_evento": "20/11/2026",
  "local": "Auditório Central"
}
```

Validações: `titulo` (obrigatório, até 150), `data_evento` (obrigatória, `dd/mm/aaaa` válida), `local` (obrigatório, até 100). Erros retornam `400 { "erro": "..." }`.

## Variáveis de ambiente

| Variável       | Descrição                                                                 |
|----------------|---------------------------------------------------------------------------|
| `SUPABASE_URL` | URL do projeto Supabase                                                    |
| `SUPABASE_KEY` | Chave pública (publishable/anon) do Supabase                              |
| `CORS_ORIGIN`  | Origens liberadas, separadas por vírgula (ex.: URL da Vercel). `*` libera todas |
| `PORT`         | Definida automaticamente pelo Render                                       |

## Executar localmente

```bash
cp .env.example .env   # preencha os valores
npm install
npm start              # http://localhost:3000
npm test               # testes automatizados
```

## Banco de dados

Scripts em `database/`: `schema.sql` (tabela, RLS e permissões) e `seed.sql` (carga inicial).

## Deploy no Render

1. New → **Web Service** → conectar este repositório.
2. Runtime: Node · Build: `npm install` · Start: `npm start`.
3. Cadastrar `SUPABASE_URL`, `SUPABASE_KEY` e `CORS_ORIGIN` em *Environment*.
4. Deploy e copiar a URL pública (`https://<servico>.onrender.com`).
