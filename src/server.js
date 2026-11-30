require('dotenv').config();
const { createApp } = require('./app');
const { createSupabaseRepo } = require('./supabaseRepo');

const { SUPABASE_URL, SUPABASE_KEY, CORS_ORIGIN = '*' } = process.env;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('Defina as variáveis de ambiente SUPABASE_URL e SUPABASE_KEY.');
  process.exit(1);
}

const app = createApp(createSupabaseRepo({ url: SUPABASE_URL, key: SUPABASE_KEY }), {
  corsOrigins: CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean),
});

// O Render informa a porta pela variável PORT.
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API de Eventos Acadêmicos rodando na porta ${PORT}`);
});
