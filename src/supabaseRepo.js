const { createClient } = require('@supabase/supabase-js');

const COLUNAS = 'id, titulo, descricao, data_evento, local';

/** Repositório de eventos que persiste na tabela `eventos` do Supabase. */
function createSupabaseRepo({ url, key }) {
  const supabase = createClient(url, key, { auth: { persistSession: false } });

  return {
    async listar() {
      const { data, error } = await supabase
        .from('eventos')
        .select(COLUNAS)
        .order('id', { ascending: true });
      if (error) throw error;
      return data;
    },

    async criar(evento) {
      const { data, error } = await supabase
        .from('eventos')
        .insert(evento)
        .select(COLUNAS)
        .single();
      if (error) throw error;
      return data;
    },
  };
}

module.exports = { createSupabaseRepo };
