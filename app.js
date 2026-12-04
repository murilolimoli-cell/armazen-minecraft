const express = require('express');

const session = require('express-session');
require('dotenv').config();

const rota_usuario = require('./routes/usuarios'); // Importando o arquivo de rotas de
const rota_categoria = require('./routes/categorias'); // Importando o arquivo de rotas de
const rota_produto = require('./routes/produtos');
const rota_movimentacao = require('./routes/movimentacoes');
const rota_painel = require('./routes/painel');
const expressLayouts = require('express-ejs-layouts'); //usar o layout em todas as
const app = express();
const port = 3000;

// Defina o layout padrão
app.use(expressLayouts);
app.set('layout', 'layouts/principal');
app.set('view engine', 'ejs'); // Configurar o motor de templates EJS
app.use(express.static('public')); // Configurar pasta para arquivos estáticos
app.use(express.json()); // utilizar dados em formato JSON
app.use(express.urlencoded({ extended: true })); // utilizar formulários

app.use(
    session({
        secret: process.env.SESSION_KEY,
        resave: false,//nao salva novamente a sessao se ela nao for modificada
        saveUninitialized:false,//nao criar sessoes vazias
        cookie: {maxAge: 900000} //duracao do cookie em milisegundos
    })

);

app.use((req,res,next) => {
    res.locals.usuarioLogado = req.session.user || null;
    next();
});

app.use('/usuarios', rota_usuario);
app.use('/categorias', rota_categoria);
app.use('/produtos', rota_produto);
app.use('/movimentacoes', rota_movimentacao);
app.use('/painel',rota_painel);



app.get('/logout', (req,res) =>{
    req.session.destroy(err =>{
        if(err){
            return res.send('Erro ao encerrar a sessão.');
        }
        res.redirect(`/usuarios/login`);
    })
});



app.get('/', (req,res) => {
    if (req.session.user) {
        res.redirect('/painel');

    }else{
        res.render('index',{
            mensagem: 'Bem-vindo ao Armazém Minecraft!'
        });
    }
   
});
app.listen(port, () => {
console.log(`Servidor executando em: http://localhost:${port}`);


});
//teste de envio