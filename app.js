require('dotenv').config();
const express = require('express');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');
const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
const pool = require('./conexao');

const app = express();

// 1. Configuração de views e layout (com caminho absoluto para a Vercel)
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(expressLayouts);
app.set('layout', 'layout');

// 2. Arquivos estáticos (CSS e imagens) e leitura de formulários
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// 3. Configuração de sessão no Supabase/PostgreSQL
app.set('trust proxy', 1);
app.use(session({
  store: new pgSession({
    pool: pool,
    tableName: 'session',
    createTableIfMissing: true
  }),
  secret: process.env.SESSION_KEY || 'chave-secreta-minecraft',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 30 * 24 * 60 * 60 * 1000,
    secure: process.env.NODE_ENV === 'production'
  }
}));

// Disponibiliza usuarioLogado para o layout.ejs e todas as páginas
app.use((req, res, next) => {
  res.locals.usuarioLogado = req.session.usuarioLogado || null;
  next();
});

// 4. Rotas (confira se os nomes batem com os arquivos da sua pasta routes)
const indexRouter = require('./routes/index');
const usuariosRouter = require('./routes/usuarios');
const categoriasRouter = require('./routes/categorias');
const produtosRouter = require('./routes/produtos');
const movimentacoesRouter = require('./routes/movimentacoes');

app.use('/', indexRouter);
app.use('/usuarios', usuariosRouter);
app.use('/categorias', categoriasRouter);
app.use('/produtos', produtosRouter);
app.use('/movimentacoes', movimentacoesRouter);

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Servidor rodando na porta ${port}`));
}

module.exports = app;