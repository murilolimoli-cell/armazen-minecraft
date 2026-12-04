const express = require('express');
const router = express.Router();
const bd = require('../conexao');

// Listar Categorias
router.get('/listar', async (req, res) => {
    try {
        let mensagem = req.query.mensagem;
        
        if (!req.session.user || !req.session.user.usuario) {
            const mensagem = 'Você precisa estar logado para acessar esta página.';
            return res.redirect(`/usuarios/login?mensagem=${encodeURIComponent(mensagem)}`);
        }
        const resultado = await bd.query('SELECT id_categoria, nome FROM categorias ORDER BY id_categoria');
        res.render('categoria', { categorias: resultado.rows, mensagem: mensagem });
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao listar categorias');
    }
});

// Pesquisar Categorias
router.post('/pesquisar', async (req, res) => {
    try {
        const { pesquisa } = req.body;
        const resultado = await bd.query(
            'SELECT id_categoria, nome FROM categorias WHERE nome ILIKE $1 ORDER BY id_categoria',
            [`%${pesquisa}%`]
        );
        res.render('categoria', { categorias: resultado.rows, mensagem: '' });
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao pesquisar categorias');
    }
});

// Tela de Nova Categoria
router.get('/nova_categoria', (req, res) => {
    res.render('nova_categoria');
});

// Cadastrar Nova Categoria
router.post('/cadastro', async (req, res) => {
    const { nome } = req.body;
    try {
        await bd.query('INSERT INTO categorias (nome) VALUES ($1)', [nome]);
        res.redirect('/categorias/listar?mensagem=Categoria criada com sucesso!');
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao cadastrar categoria');
    }
});

// Tela de Alterar Categoria
router.get('/alterar/:id_categoria', async (req, res) => {
    const { id_categoria } = req.params;
    try {
        const resultado = await bd.query('SELECT id_categoria, nome FROM categorias WHERE id_categoria = $1', [id_categoria]);
        if (resultado.rows.length > 0) {
            res.render('alterar_categoria', { categoria: resultado.rows[0] });
        } else {
            res.status(404).send('Categoria não encontrada');
        }
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao abrir a página de alteração');
    }
});

// Processar Alteração de Categoria
router.post('/alterar/:id_categoria', async (req, res) => {
    const { id_categoria } = req.params;
    const { nome } = req.body;
    try {
        await bd.query('UPDATE categorias SET nome = $1 WHERE id_categoria = $2', [nome, id_categoria]);
        res.redirect('/categorias/listar?mensagem=Categoria alterada com sucesso!');
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao alterar categoria');
    }
});

// Excluir Categoria
router.post('/excluir/:id_categoria', async (req, res) => {
    const { id_categoria } = req.params;
    try {
        await bd.query('DELETE FROM categorias WHERE id_categoria = $1', [id_categoria]);
        res.redirect('/categorias/listar?mensagem=Categoria excluída com sucesso!');
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao excluir categoria');
    }
});

module.exports = router;