const LIMITES = { titulo: 150, local: 100 };

function texto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

function dataValida(valor) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(valor);
  if (!m) return false;
  const [dia, mes, ano] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  return d.getUTCFullYear() === ano && d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia;
}

/**
 * Valida e normaliza os dados de um evento.
 * Retorna { evento } quando válido ou { erro } com a mensagem do problema.
 */
function validarEvento(body = {}) {
  const titulo = texto(body.titulo);
  const local = texto(body.local);
  const data_evento = texto(body.data_evento);
  const descricao = texto(body.descricao) || null;

  if (!titulo) return { erro: 'O título é obrigatório.' };
  if (titulo.length > LIMITES.titulo) return { erro: `O título deve ter no máximo ${LIMITES.titulo} caracteres.` };
  if (!data_evento) return { erro: 'A data do evento é obrigatória.' };
  if (!dataValida(data_evento)) return { erro: 'A data deve estar no formato dd/mm/aaaa e ser uma data válida.' };
  if (!local) return { erro: 'O local é obrigatório.' };
  if (local.length > LIMITES.local) return { erro: `O local deve ter no máximo ${LIMITES.local} caracteres.` };

  return { evento: { titulo, descricao, data_evento, local } };
}

module.exports = { validarEvento };
