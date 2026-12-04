const express = require('express');
const rota_usuario = require('./routes/usuarios');
const rota_categoria = require('./routes/categorias');


const expressLayouts = require('express-ejs-layouts');
const app = express(); 
const port = 3000;

app.use(expressLayouts);
app.set('layout', 'layouts/principal');
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/usuarios', rota_usuario);
app.use('/categorias', rota_categoria);

const rota_categoria = require('./routes/categorias');
app.use('/categorias', rota_categoria);

app.get('/', (req, res) => {
    res.render('indexs', { mensagem: '' });
}); 

app.listen(port, () => {
    console.log(`Servidor executando em: http://localhost:${port}`)
});