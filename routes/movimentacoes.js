const express = require('express');
const router = express.Router();
const bd = require('../conexao');

const exigirLogin = (req, res, next) => {
    if (!req.session.user || !req.session.user.usuario) {
        const mensagem = encodeURIComponent('Você precisa estar logado para acessar esta página.');
        return res.redirect(`/usuarios/login?mensagem=${mensagem}`);
    }

    next();
};

// Listar Movimentações
router.get('/listar', async (req, res) => {
    try {
        const mensagem = req.query.mensagem;
        if(!req.session.user || !req.session.user.usuario){
            const mensagem ='Você precisa estar logado para acessat esta página. '
            return res.redirect(`/usuarios/login?mensagem=${mensagem}`)
        }
        const resultado = await bd.query(`
            SELECT m.id_movimentacao, m.tipo_movimentacao, 
                   TO_CHAR(m.data_movimentacao, 'DD/MM/YYYY') AS data_movimentacao, 
                   m.quantidade, m.novo_estoque, m.descricao, 
                   p.nome AS nome_produto, 
                   COALESCE(NULLIF(u.nome, ''), u.usuario) AS nome_usuario
            FROM movimentacoes m
            JOIN produtos p ON m.id_produto = p.id_produto
            JOIN usuarios u ON m.id_usuario = u.id_usuario
            ORDER BY m.id_movimentacao DESC
        `);
        res.render('movimentacao', { movimentacoes: resultado.rows, mensagem: mensagem });
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao listar movimentações');
    }
});

// Pesquisar Movimentações
router.post('/pesquisar', async (req, res) => {
    try {
        const { pesquisa } = req.body;
        const resultado = await bd.query(`
            SELECT m.id_movimentacao, m.tipo_movimentacao, 
                   TO_CHAR(m.data_movimentacao, 'DD/MM/YYYY') AS data_movimentacao, 
                   m.quantidade, m.novo_estoque, m.descricao, 
                   p.nome AS nome_produto, 
                   COALESCE(NULLIF(u.nome, ''), u.usuario) AS nome_usuario
            FROM movimentacoes m
            JOIN produtos p ON m.id_produto = p.id_produto
            JOIN usuarios u ON m.id_usuario = u.id_usuario
            WHERE p.nome ILIKE $1 OR m.descricao ILIKE $1
            ORDER BY m.id_movimentacao DESC
        `, [`%${pesquisa}%`]);
        res.render('movimentacao', { movimentacoes: resultado.rows, mensagem: '' });
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao pesquisar movimentações');
    }
});

// Abrir Tela de Nova Movimentação (traz nome e usuario para evitar opções em branco)
router.get('/nova_movimentacao', async (req, res) => {
    try {
        const produtosRes = await bd.query('SELECT id_produto, nome FROM produtos ORDER BY nome');
        const usuariosRes = await bd.query('SELECT id_usuario, nome, usuario FROM usuarios ORDER BY id_usuario');
        res.render('nova_movimentacao', { 
            produtos: produtosRes.rows, 
            usuarios: usuariosRes.rows 
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao carregar formulário de movimentação');
    }
});

// Cadastrar Movimentação e Atualizar Estoque
router.post('/cadastro', async (req, res) => {
    const { tipo_movimentacao, data_movimentacao, quantidade, descricao, id_produto, id_usuario } = req.body;
    const qtd = parseFloat(quantidade);

    try {
        const prodRes = await bd.query('SELECT estoque FROM produtos WHERE id_produto = $1', [id_produto]);
        if (prodRes.rows.length === 0) {
            return res.status(404).send('Produto não encontrado');
        }

        const estoqueAtual = parseFloat(prodRes.rows[0].estoque);
        const novoEstoque = tipo_movimentacao.toLowerCase() === 'entrada'
            ? estoqueAtual + qtd
            : estoqueAtual - qtd;

        await bd.query(
            `INSERT INTO movimentacoes (tipo_movimentacao, data_movimentacao, quantidade, novo_estoque, descricao, id_produto, id_usuario) 
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [tipo_movimentacao, data_movimentacao, qtd, novoEstoque, descricao, id_produto, id_usuario]
        );

        await bd.query('UPDATE produtos SET estoque = $1 WHERE id_produto = $2', [novoEstoque, id_produto]);

        res.redirect('/movimentacoes/listar?mensagem=Movimentação registrada com sucesso!');
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao registrar movimentação');
    }
});

// Tela de Estoque Atual (aceita /estoque e /listar_estoque)
router.get(['/estoque', '/listar_estoque'], exigirLogin, async (req, res) => {
    try {
        const mensagem = req.query.mensagem;
        const resultado = await bd.query(`
            SELECT p.id_produto, p.nome, p.nome AS nome_produto, p.estoque, p.estoque_minimo, p.valor,
                   c.nome AS nome_categoria
            FROM produtos p
            LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
            ORDER BY p.nome
        `);
        res.render('estoque', { produtos: resultado.rows, mensagem: mensagem });
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao carregar estoque');
    }
});

// Pesquisar no Estoque Atual
router.post('/pesquisar_estoque', exigirLogin, async (req, res) => {
    try {
        const { pesquisa } = req.body;
        const resultado = await bd.query(`
            SELECT p.id_produto, p.nome, p.nome AS nome_produto, p.estoque, p.estoque_minimo, p.valor,
                   c.nome AS nome_categoria
            FROM produtos p
            LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
            WHERE p.nome ILIKE $1
            ORDER BY p.nome
        `, [`%${pesquisa}%`]);
        res.render('estoque', { produtos: resultado.rows, mensagem: '' });
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao pesquisar estoque');
    }
});

module.exports = router;