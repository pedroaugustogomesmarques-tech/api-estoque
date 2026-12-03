const itemRepository = require('../repositories/itemRepository');
const categoriaRepository = require('../repositories/categoriaRepository');
const parseIds = require('../utils/parseIds');
const { criarItemDto, atualizarItemDto } = require('../dtos/itemDto');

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
        const dadosLimpos = criarItemDto(dados);

        if (!dadosLimpos.nome || typeof dadosLimpos.nome !== 'string' || !dadosLimpos.nome.trim()) {
            const erro = new Error('O nome do item é obrigatório.');
            erro.statusCode = 400;
            throw erro;
        }

        if (
            dadosLimpos.quantidade === undefined ||
            dadosLimpos.quantidade === null ||
            typeof dadosLimpos.quantidade === 'boolean' ||
            isNaN(Number(dadosLimpos.quantidade)) ||
            Number(dadosLimpos.quantidade) < 0
        ) {
            const erro = new Error('A quantidade deve ser um número maior ou igual a zero.');
            erro.statusCode = 400;
            throw erro;
        }

        if (
            dadosLimpos.preco === undefined ||
            dadosLimpos.preco === null ||
            typeof dadosLimpos.preco === 'boolean' ||
            isNaN(Number(dadosLimpos.preco)) ||
            Number(dadosLimpos.preco) < 0
        ) {
            const erro = new Error('O preço é obrigatório e deve ser um número maior ou igual a zero.');
            erro.statusCode = 400;
            throw erro;
        }

        const categoriaIdNumerico = await this._validarCategoria(dadosLimpos.categoriaId);

        const novoItem = {
            nome: dadosLimpos.nome.trim(),
            quantidade: Number(dadosLimpos.quantidade),
            preco: Number(dadosLimpos.preco),
            categoriaId: categoriaIdNumerico
        };


        return await itemRepository.criar(novoItem);
    }

    async listarItens({ page, limit, id, nome, status, categoriaId } = {}) {
        const pagina = page === undefined ? 1 : Number(page);
        const limite = limit === undefined ? 10 : Number(limit);

        if (!Number.isInteger(pagina) || pagina < 1) {
            const erro = new Error('O parâmetro page deve ser um número inteiro maior ou igual a 1.');
            erro.statusCode = 400;
            throw erro;
        }
        if (!Number.isInteger(limite) || limite < 1 || limite > 100) {
            const erro = new Error('O parâmetro limit deve ser um número inteiro entre 1 e 100.');
            erro.statusCode = 400;
            throw erro;
        }

        const filtros = {};

        // Status padrão ATIVO
        filtros.status = status ? String(status).toUpperCase() : 'ATIVO';

        // Filtro por múltiplos IDs (ex: ?id=3,1)
        if (id !== undefined) {
            const ids = parseIds(id);
            filtros.id = { $in: ids };
        }

        // Filtro parcial por nome (case-insensitive)
        if (nome) {
            filtros.nome = { $regex: nome, $options: 'i' };
        }

        // Filtro por categoriaId
        if (categoriaId !== undefined) {
            const categoriaIdNumerico = Number(categoriaId);
            if (!String(categoriaId).trim() || !Number.isInteger(categoriaIdNumerico) || categoriaIdNumerico <= 0) {
                const erro = new Error('O parâmetro categoriaId deve ser um número inteiro positivo.');
                erro.statusCode = 400;
                throw erro;
            }
            filtros.categoriaId = categoriaIdNumerico;
        }

        const skip = (pagina - 1) * limite;

        const dados = await itemRepository.listar(skip, limite, filtros);
        const total = await itemRepository.contar(filtros);

        return {
            dados,
            pagina,
            limite,
            total,
            totalPaginas: Math.ceil(total / limite)
        };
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
        const dadosAtualizacao = atualizarItemDto(dados);

        if (dadosAtualizacao.nome !== undefined) {
            if (typeof dadosAtualizacao.nome !== 'string' || !dadosAtualizacao.nome.trim()) {
                const erro = new Error('O nome do item não pode ficar vazio.');
                erro.statusCode = 400;
                throw erro;
            }
            dadosAtualizacao.nome = dadosAtualizacao.nome.trim();
        }

        if (dadosAtualizacao.preco !== undefined) {
            if (
                dadosAtualizacao.preco === null ||
                typeof dadosAtualizacao.preco === 'boolean' ||
                String(dadosAtualizacao.preco).trim() === '' ||
                isNaN(Number(dadosAtualizacao.preco)) ||
                Number(dadosAtualizacao.preco) < 0
            ) {
                const erro = new Error('O preço deve ser um número maior ou igual a zero.');
                erro.statusCode = 400;
                throw erro;
            }
            dadosAtualizacao.preco = Number(dadosAtualizacao.preco);
        }

        if (dadosAtualizacao.categoriaId !== undefined) {
            dadosAtualizacao.categoriaId = await this._validarCategoria(dadosAtualizacao.categoriaId);
        }

        if (dadosAtualizacao.status !== undefined) {
            const statusFormatado = String(dadosAtualizacao.status).toUpperCase();
            if (!['ATIVO', 'INATIVO'].includes(statusFormatado)) {
                const erro = new Error('O status deve ser ATIVO ou INATIVO.');
                erro.statusCode = 400;
                throw erro;
            }
            dadosAtualizacao.status = statusFormatado;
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