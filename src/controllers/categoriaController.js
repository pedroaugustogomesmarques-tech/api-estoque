const categoriaService = require('../services/categoriaService');
const itemService = require('../services/itemService');

class CategoriaController {
    async criar(req, res) {
        try {
            // Repassa os dados recebidos (req.body) para o Service
            const categoria = await categoriaService.criarCategoria(req.body);
            // Retorna 201 (Created) e os dados salvos
            return res.status(201).json(categoria);
        } catch (error) {
            // Se o Service barrar alguma regra, cai aqui e retorna 400 (Bad Request)
            return res.status(400).json({ erro: error.message });
        }
    }

    async listar(req, res) {
        try {
    // 1. Extrai a paginação e os novos filtros da URL
    const { page, limit, id, nome, status, dataInicio, dataFim } = req.query;

    // 2. Repassa tudo para o Service (ajuste o nome do método do service se for diferente)
    const resultado = await categoriaService.listarCategorias({
        page,
        limit,
        id, 
        nome, 
        status,
        dataInicio,
        dataFim
    });

            // 3. Devolve o objeto paginado com status 200
            return res.status(200).json(resultado);
        } catch (error) {
            // 4. Se o service barrar (page/limit inválido), responde 400
            return res.status(400).json({ erro: error.message });
        }
    }

    async buscarPorId(req, res) {
     try {
        const { id } = req.params;

        const categoria = await categoriaService.buscarPorId(id);

        // Se o service retornar vazio, devolvemos o 404 Not Found
        if (!categoria) {
            return res.status(404).json({ erro: 'Categoria não encontrada.' });
        }

        return res.status(200).json(categoria);
    } catch (error) {
        return res.status(400).json({ erro: error.message });
    }
}

async listarItens(req, res) {
        try {
            const { id } = req.params;

            // 1. Confere se a categoria existe (e se o ID da URL é numérico válido)
            const categoria = await categoriaService.buscarPorId(id);
            if (!categoria) {
                return res.status(404).json({ erro: 'Categoria não encontrada.' });
            }

            // 2. Extrai os filtros opcionais da query string (ignorando categoriaId da query, pois vale o :id da rota)
            const { page, limit, id: itemId, nome, status } = req.query;

            // 3. Reutiliza o listarItens do ItemService forçando o categoriaId da rota
            const resultado = await itemService.listarItens({
                page,
                limit,
                id: itemId,
                nome,
                status,
                categoriaId: id
            });

            return res.status(200).json(resultado);
        } catch (error) {
            return res.status(error.statusCode || 400).json({ erro: error.message });
        }
    }

    async atualizar(req, res) {
        try {
            const categoria = await categoriaService.atualizarCategoria(req.params.id, req.body);
            return res.status(200).json(categoria);
        } catch (error) {
            return res.status(error.statusCode || 400).json({ erro: error.message });
        }
    }

    async deletar(req, res) {
        try {
            await categoriaService.deletarCategoria(req.params.id);
            return res.status(204).send(); // 204 (No Content - sucesso sem nada para mostrar)
        } catch (error) {
            return res.status(error.statusCode || 400).json({ erro: error.message });
        }
    }
}

module.exports = new CategoriaController();