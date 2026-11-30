const itemRepository = require('../repositories/itemRepository');
const categoriaRepository = require('../repositories/categoriaRepository');

class ItemService {
    _validarId(id) {
        const idNumerico = Number(id);
        if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
            const erro = new Error('ID inválido. Informe um número inteiro positivo.');
            erro.statusCode = 400;
            throw erro;
        }
        return idNumerico;
    }

    async _validarCategoria(categoriaId) {
        if (
            categoriaId === undefined ||
            categoriaId === null ||
            categoriaId === '' ||
            typeof categoriaId === 'boolean' ||
            !Number.isInteger(Number(categoriaId)) ||
            Number(categoriaId) <= 0
        ) {
            const erro = new Error('O categoriaId é obrigatório e deve ser um número válido.');
            erro.statusCode = 400;
            throw erro;
        }

        const categoriaIdNumerico = Number(categoriaId);
        const categoria = await categoriaRepository.buscarPorId(categoriaIdNumerico);

        if (!categoria) {
            const erro = new Error('Categoria não encontrada.');
            erro.statusCode = 400;
            throw erro;
        }

        if (categoria.status !== 'ATIVO') {
            const erro = new Error('Categoria inativa.');
            erro.statusCode = 400;
            throw erro;
        }

        return categoriaIdNumerico;
    }

    async criarItem(dados) {
        if (!dados.nome || !dados.nome.trim()) {
            const erro = new Error('O nome do item é obrigatório.');
            erro.statusCode = 400;
            throw erro;
        }
        if (dados.quantidade == null || dados.quantidade < 0) {
            const erro = new Error('A quantidade não pode ser negativa.');
            erro.statusCode = 400;
            throw erro;
        }

        const categoriaIdNumerico = await this._validarCategoria(dados.categoriaId);

        const novoItem = {
            ...dados,
            nome: dados.nome.trim(),
            categoriaId: categoriaIdNumerico
        };
        delete novoItem.id;
        delete novoItem._id;

        return await itemRepository.criar(novoItem);
    }
    
    async listarItens() {
        return await itemRepository.listar();
    }
    
    async buscarItem(id) {
        const idNumerico = this._validarId(id);
        const item = await itemRepository.buscarPorId(idNumerico);
        
        if (!item) {
            const erro = new Error('Item não encontrado.');
            erro.statusCode = 404;
            throw erro;
        }
        return item;
    }
    
    async atualizarItem(id, dados) {
        const idNumerico = this._validarId(id);

        const dadosAtualizacao = { ...dados };
        delete dadosAtualizacao.id;
        delete dadosAtualizacao._id;
        delete dadosAtualizacao.createdAt;
        delete dadosAtualizacao.updatedAt;

        if (dadosAtualizacao.nome !== undefined) {
            if (!dadosAtualizacao.nome.trim()) {
                const erro = new Error('O nome do item não pode ficar vazio.');
                erro.statusCode = 400;
                throw erro;
            }
            dadosAtualizacao.nome = dadosAtualizacao.nome.trim();
        }

        if (dadosAtualizacao.quantidade !== undefined && dadosAtualizacao.quantidade < 0) {
            const erro = new Error('A quantidade não pode ser negativa.');
            erro.statusCode = 400;
            throw erro;
        }

        const itemAtualizado = await itemRepository.atualizar(idNumerico, dadosAtualizacao);
        if (!itemAtualizado) {
            const erro = new Error('Item não encontrado.');
            erro.statusCode = 404;
            throw erro;
        }

        return itemAtualizado;
    }
    
    async deletarItem(id) {
        const idNumerico = this._validarId(id);
        const item = await itemRepository.buscarPorId(idNumerico);

        if (!item) {
            const erro = new Error('Item não encontrado.');
            erro.statusCode = 404;
            throw erro;
        }

        if (item.status === 'INATIVO') {
            const erro = new Error('Este item já está inativo.');
            erro.statusCode = 400;
            throw erro;
        }

        return await itemRepository.deletar(idNumerico);
    }
}

module.exports = new ItemService();