require('dotenv').config();
const express = require('express');
const path = require('path');
const session = require('express-session');
const PgStore = require('connect-pg-simple')(session);
const bd = require('./conexao');

const app = express();
const port = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Configuração de sessão persistente no Supabase (Passo 2)
app.set('trust proxy', 1);

app.use(session({
  store: new PgStore({
    pool: bd,
    tableName: 'session',
    pruneSessionInterval: false
  }),
  secret: process.env.SESSION_KEY,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 900000,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.VERCEL === '1'
  }
}));

app.use((req, res, next) => {
  res.locals.usuarioLogado = req.session.user || null;
  next();
});

// Importação e registro das rotas
const usuariosRoutes = require('./routes/usuarios');
const categoriasRoutes = require('./routes/categorias');
const produtosRoutes = require('./routes/produtos');
const movimentacoesRoutes = require('./routes/movimentacoes');
const painelRoutes = require('./routes/painel');

app.use('/usuarios', usuariosRoutes);
app.use('/categorias', categoriasRoutes);
app.use('/produtos', produtosRoutes);
app.use('/movimentacoes', movimentacoesRoutes);
app.use('/painel', painelRoutes);

app.get('/', (req, res) => {
  res.render('index', { mensagem: 'Bem vindo ao Armazem Minecraft!' });
});

// Inicialização local vs. Vercel (Passo 3)
if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`Servidor executando em: http://localhost:${port}`);
  });
}

module.exports = app;