const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');

function createMemoryRepo(seed = []) {
  const rows = seed.map((e, i) => ({ id: i + 1, ...e }));
  return {
    async listar() {
      return rows.map((r) => ({ ...r }));
    },
    async criar(evento) {
      const novo = { id: rows.length + 1, ...evento };
      rows.push(novo);
      return { ...novo };
    },
  };
}

async function startServer(repo, options) {
  const app = createApp(repo, options);
  const server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  const { port } = server.address();
  return { server, baseUrl: `http://127.0.0.1:${port}` };
}

const semana = {
  titulo: 'Semana da Engenharia',
  descricao: 'Palestras sobre inovação.',
  data_evento: '20/11/2026',
  local: 'Auditório Central',
};

describe('GET /eventos', () => {
  let ctx;
  before(async () => {
    ctx = await startServer(createMemoryRepo([semana]));
  });
  after(() => ctx.server.close());

  test('lista os eventos cadastrados', async () => {
    const res = await fetch(`${ctx.baseUrl}/eventos`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), [{ id: 1, ...semana }]);
  });
});

function post(baseUrl, body) {
  return fetch(`${baseUrl}/eventos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('POST /eventos', () => {
  let ctx;
  before(async () => {
    ctx = await startServer(createMemoryRepo());
  });
  after(() => ctx.server.close());

  test('cadastra um evento válido e ele passa a aparecer na listagem', async () => {
    const novo = {
      titulo: 'Workshop de IA',
      descricao: 'Introdução à IA.',
      data_evento: '25/11/2026',
      local: 'Laboratório 3',
    };
    const res = await post(ctx.baseUrl, novo);
    assert.equal(res.status, 201);
    assert.deepEqual(await res.json(), { id: 1, ...novo });

    const lista = await (await fetch(`${ctx.baseUrl}/eventos`)).json();
    assert.deepEqual(lista, [{ id: 1, ...novo }]);
  });
});

describe('CORS', () => {
  let ctx;
  before(async () => {
    ctx = await startServer(createMemoryRepo(), {
      corsOrigins: ['https://eventos.vercel.app'],
    });
  });
  after(() => ctx.server.close());

  test('libera a origem do frontend configurada', async () => {
    const res = await fetch(`${ctx.baseUrl}/eventos`, {
      headers: { Origin: 'https://eventos.vercel.app' },
    });
    assert.equal(res.headers.get('access-control-allow-origin'), 'https://eventos.vercel.app');
  });

  test('não libera origens desconhecidas', async () => {
    const res = await fetch(`${ctx.baseUrl}/eventos`, {
      headers: { Origin: 'https://site-malicioso.com' },
    });
    assert.equal(res.headers.get('access-control-allow-origin'), null);
  });

  test('responde ao preflight do POST', async () => {
    const res = await fetch(`${ctx.baseUrl}/eventos`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'https://eventos.vercel.app',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'content-type',
      },
    });
    assert.equal(res.status, 204);
    assert.match(res.headers.get('access-control-allow-methods'), /POST/);
  });
});

describe('falha no banco de dados', () => {
  let ctx;
  before(async () => {
    const quebrado = {
      async listar() { throw new Error('conexão recusada'); },
      async criar() { throw new Error('conexão recusada'); },
    };
    ctx = await startServer(quebrado);
  });
  after(() => ctx.server.close());

  test('GET responde 500 com mensagem de erro', async () => {
    const res = await fetch(`${ctx.baseUrl}/eventos`);
    assert.equal(res.status, 500);
    assert.equal(typeof (await res.json()).erro, 'string');
  });

  test('POST responde 500 com mensagem de erro', async () => {
    const res = await post(ctx.baseUrl, { titulo: 'X', data_evento: '02/12/2026', local: 'B' });
    assert.equal(res.status, 500);
    assert.equal(typeof (await res.json()).erro, 'string');
  });
});

describe('POST /eventos com dados inválidos', () => {
  let ctx;
  before(async () => {
    ctx = await startServer(createMemoryRepo());
  });
  after(() => ctx.server.close());

  const valido = { titulo: 'X', data_evento: '02/12/2026', local: 'Bloco B' };
  const casos = [
    ['sem título', { ...valido, titulo: '' }],
    ['título só com espaços', { ...valido, titulo: '   ' }],
    ['título maior que 150 caracteres', { ...valido, titulo: 'a'.repeat(151) }],
    ['sem local', { ...valido, local: undefined }],
    ['local maior que 100 caracteres', { ...valido, local: 'a'.repeat(101) }],
    ['sem data', { ...valido, data_evento: undefined }],
    ['data fora do formato dd/mm/aaaa', { ...valido, data_evento: '2026-12-02' }],
    ['data inexistente', { ...valido, data_evento: '31/02/2026' }],
  ];

  for (const [nome, body] of casos) {
    test(`rejeita evento ${nome}`, async () => {
      const res = await post(ctx.baseUrl, body);
      assert.equal(res.status, 400);
      const json = await res.json();
      assert.equal(typeof json.erro, 'string');
    });
  }

  test('não grava nada quando a validação falha', async () => {
    const lista = await (await fetch(`${ctx.baseUrl}/eventos`)).json();
    assert.deepEqual(lista, []);
  });

  test('remove espaços das bordas e grava descrição vazia como null', async () => {
    const res = await post(ctx.baseUrl, {
      titulo: '  Jornada Web  ',
      descricao: '   ',
      data_evento: '02/12/2026',
      local: ' Bloco B ',
    });
    assert.equal(res.status, 201);
    assert.deepEqual(await res.json(), {
      id: 1,
      titulo: 'Jornada Web',
      descricao: null,
      data_evento: '02/12/2026',
      local: 'Bloco B',
    });
  });
});
