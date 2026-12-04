const express = require('express');
const router = express.Router();
const bd = require('../conexao');

// Tela de Cadastro de Produto
router.get('/novo_produto', async (req, res) => {
    try {
        const resultado = await bd.query('SELECT id_categoria, nome FROM categorias ORDER BY nome');
        res.render('novo_produto', { categorias: resultado.rows });
    } catch (err) {
        console.error('Erro ao buscar categorias:', err);
        res.status(500).send('Erro no servidor ao buscar categorias');
    }
});

// Cadastrar Novo Produto
router.post('/cadastro', async (req, res) => {
    const { nome, estoque, estoque_minimo, valor, data_vencimento, imagem, id_categoria } = req.body;
    const vencimento = data_vencimento || null;

    try {
        await bd.query(
            `INSERT INTO produtos (nome, estoque, estoque_minimo, valor, data_vencimento, imagem, id_categoria)
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [nome, estoque, estoque_minimo, valor, vencimento, imagem, id_categoria]
        );
        res.redirect('/produtos/listar?mensagem=Produto criado com sucesso!');
    } catch (err) {
        console.error('Erro ao cadastrar produto:', err);
        res.status(500).send('Erro no servidor ao cadastrar produto');
    }
});

// Listar Produtos
router.get('/listar', async (req, res) => {
    try {
        let mensagem = req.query.mensagem;
        if(!req.session.user || !req.session.user.usuario){
            mensagem ='Você precisa estar logado para acessat esta página. '
            return res.redirect(`/usuarios/login?mensagem=${mensagem}`)
        }
        const resultado = await bd.query(`
            SELECT
                produtos.id_produto,
                produtos.nome AS nome_produto,
                produtos.estoque,
                produtos.estoque_minimo,
                produtos.valor,
                TO_CHAR(produtos.data_vencimento, 'DD/MM/YYYY') AS data_vencimento,
                produtos.imagem,
                categorias.nome AS nome_categoria
            FROM produtos
            JOIN categorias ON produtos.id_categoria = categorias.id_categoria
            ORDER BY produtos.id_produto
        `);
        res.render('produto', { produtos: resultado.rows, mensagem: mensagem });
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao listar produtos');
    }
});

// Pesquisar Produtos
router.post('/pesquisar', async (req, res) => {
    try {
        const { pesquisa } = req.body;
        const resultado = await bd.query(`
            SELECT
                produtos.id_produto,
                produtos.nome AS nome_produto,
                produtos.estoque,
                produtos.estoque_minimo,
                produtos.valor,
                TO_CHAR(produtos.data_vencimento, 'DD/MM/YYYY') AS data_vencimento,
                produtos.imagem,
                categorias.nome AS nome_categoria
            FROM produtos
            JOIN categorias ON produtos.id_categoria = categorias.id_categoria
            WHERE produtos.nome ILIKE $1
            ORDER BY produtos.id_produto
        `, [`%${pesquisa}%`]);
        res.render('produto', { produtos: resultado.rows, mensagem: '' });
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro no servidor ao pesquisar produtos');
    }
});

// Tela de Alterar Produto
router.get('/alterar/:id_produto', async (req, res) => {
    const { id_produto } = req.params;
    try {
        const produtoResultado = await bd.query(`
            SELECT
                produtos.id_produto,
                produtos.nome AS nome_produto,
                produtos.estoque,
                produtos.estoque_minimo,
                produtos.valor,
                produtos.imagem,
                produtos.data_vencimento,
                produtos.id_categoria,
                categorias.nome AS nome_categoria
            FROM produtos
            JOIN categorias ON produtos.id_categoria = categorias.id_categoria
            WHERE produtos.id_produto = $1
        `, [id_produto]);

        const categoriasResultado = await bd.query('SELECT id_categoria, nome FROM categorias ORDER BY nome');

        if (produtoResultado.rows.length > 0) {
            res.render('alterar_produto', {
                produto: produtoResultado.rows[0],
                categorias: categoriasResultado.rows
            });
        } else {
            res.status(404).send('Produto não encontrado');
        }
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao abrir a página de alteração');
    }
});

// Processar Alteração de Produto
router.post('/alterar/:id_produto', async (req, res) => {
    const { id_produto } = req.params;
    const { nome_produto, estoque, estoque_minimo, valor, data_vencimento, id_categoria, imagem } = req.body;
    const vencimento = data_vencimento || null;

    try {
        await bd.query(`
            UPDATE produtos
            SET
                nome = $1,
                estoque = $2,
                estoque_minimo = $3,
                valor = $4,
                data_vencimento = $5,
                id_categoria = $6,
                imagem = $7
            WHERE id_produto = $8
        `, [nome_produto, estoque, estoque_minimo, valor, vencimento, id_categoria, imagem, id_produto]);

        res.redirect('/produtos/listar?mensagem=Produto alterado com sucesso!');
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao alterar produto');
    }
});

// Excluir Produto
router.post('/excluir/:id_produto', async (req, res) => {
    const { id_produto } = req.params;
    try {
        await bd.query('DELETE FROM produtos WHERE id_produto = $1', [id_produto]);
        res.redirect('/produtos/listar?mensagem=Produto excluído com sucesso!');
    } catch (err) {
        console.error('Erro ao excluir produto:', err);
        res.status(500).send('Erro no servidor ao excluir produto');
    }
});

module.exports = router;