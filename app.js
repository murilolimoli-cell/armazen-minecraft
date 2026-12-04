require('dotenv').config();
const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const session = require('express-session');
const PgStore = require('connect-pg-simple')(session);
const bd = require('./conexao'); // ./conexao (um ponto só, pois app.js está na raiz)

const rota_usuario = require('./routes/usuarios');
const rota_categoria = require('./routes/categorias');
const rota_produto = require('./routes/produtos');
const rota_movimentacao = require('./routes/movimentacoes');
const rota_painel = require('./routes/painel');

const app = express();
const port = 3000;

// Configuração necessária para cookies seguros na Vercel
app.set('trust proxy', 1);

// Layout e EJS
app.use(expressLayouts);
app.set('layout', 'layouts/principal');
app.set('view engine', 'ejs');
app.use(express.static('public'));

// Leitura de JSON e formulários
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuração de Sessão no PostgreSQL / Supabase (Aula 10 + Tutorial 04)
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

// Disponibiliza o usuário logado para o principal.ejs
app.use((req, res, next) => {
  res.locals.usuarioLogado = req.session.user || null;
  next();
});

// Rotas do sistema
app.use('/usuarios', rota_usuario);
app.use('/categorias', rota_categoria);
app.use('/produtos', rota_produto);
app.use('/movimentacoes', rota_movimentacao);
app.use('/painel', rota_painel);

// Rota de Logout (Aula 10)
app.get('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      return res.send('Erro ao encerrar a sessão.');
    }
    res.redirect('/usuarios/login');
  });
});

// Rota inicial (Aula 10)
app.get('/', (req, res) => {
  if (req.session.user) {
    res.redirect('/painel');
  } else {
    res.render('index', { mensagem: 'Bem-vindo ao Armazém Minecraft!' });
  }
});

// Inicialização local ou exportação para a Vercel (Tutorial 04)
if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`Servidor executando em: http://localhost:${port}`);
  });
}

module.exports = app;