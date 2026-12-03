const categoriaRepository = require('../repositories/categoriaRepository');
const parseIds = require('../utils/parseIds');
const { criarCategoriaDto, atualizarCategoriaDto } = require('../dtos/categoriaDto');

class CategoriaService {
    async criarCategoria(dados) {
        const dadosLimpos = criarCategoriaDto(dados);

        if (!dadosLimpos.nome || typeof dadosLimpos.nome !== 'string' || dadosLimpos.nome.trim() === '') {
            throw new Error('O nome da categoria é obrigatório.');
        }

        dadosLimpos.nome = dadosLimpos.nome.trim();

        return await categoriaRepository.criar(dadosLimpos);
    }

    async listarCategorias({page, limit, id, nome, status, dataInicio, dataFim} = {}) {
        // . Valores padrão: se não vier nada na URL, usa página 1 e 10 por página
        const pagina = page === undefined ? 1 : Number(page);
        const limite = limit === undefined ? 10 : Number(limit);

        // . Validações (regras de negócio)
        if (!Number.isInteger(pagina) || pagina < 1) {
            throw new Error('O parâmetro page deve ser um número inteiro maior ou igual a 1.');
        }
        if (!Number.isInteger(limite) || limite < 1 || limite > 100) {
            throw new Error('O parâmetro limit deve ser um número inteiro entre 1 e 100.');
        }

        const filtros = {};

        filtros.status = status ? status.toUpperCase() : 'ATIVO';

        // Regra do ID (Exato)
      // Regra do ID múltiplo (ex: ?id=2,4,1)
        if (id !== undefined) {
            const ids = parseIds(id);
            filtros.id = { $in: ids };
        }
        

        // Regra do Nome (Busca parcial com Regex)
        if (nome) {
            filtros.nome = { $regex: nome, $options: 'i' };
        }

        // Regra da Data (Cria a janela de 24 horas para aquele dia)
     if (dataInicio || dataFim) {
        filtros.createdAt = {};

        if (dataInicio) {
            const inicio = new Date(`${dataInicio}T00:00:00.000Z`); if (isNaN(inicio.getTime())) { throw new Error('Data de início inválida. Use o formato AAAA-MM-DD.'); } filtros.createdAt.$gte = inicio; }  if (dataFim) { const fim = new Date(`${dataFim}T23:59:59.999Z`);
            if (isNaN(fim.getTime())) {
                throw new Error('Data fim inválida. Use o formato AAAA-MM-DD.');
            }
            filtros.createdAt.$lte = fim;
        }

        if (filtros.createdAt.$gte && filtros.createdAt.$lte && filtros.createdAt.$gte > filtros.createdAt.$lte) {
            throw new Error('A data de início não pode ser maior que a data fim.');
        }
    }

        // . Conta de quantos documentos pular
        const skip = (pagina - 1) * limite;

        // . Busca a página e o total
        const dados = await categoriaRepository.listar(skip, limite, filtros);
        const total = await categoriaRepository.contar(filtros);

        // . Monta a resposta
        return {
            dados,
            pagina,
            limite,
            total,
            totalPaginas: Math.ceil(total / limite)
        };
    }

    async buscarPorId(id) {
    // Verifica se o ID recebido pode ser convertido para um número válido
    if (isNaN(Number(id))) {
        throw new Error('Formato de ID inválido. O ID deve ser um número.');
    }

    //  Busca no repositório
    const categoria = await categoriaRepository.buscarPorId(id);

    // 3. Retorna a categoria (se não achar, vai retornar null e o Controller lida com o 404)
    return categoria;
}

   async atualizarCategoria(id, dados) {
        // 1. Valida o ID numérico antes de ir ao banco
        const idNumerico = Number(id);
        if (!id || !Number.isInteger(idNumerico) || idNumerico < 1) {
            throw new Error('Formato de ID inválido. O ID deve ser um número inteiro válido.');
        }

        // 2. Blinda campos protegidos e chama a categoria Dtos
        const dadosAtualizacao = atualizarCategoriaDto(dados);

        if (Object.keys(dadosAtualizacao).length === 0) {
            throw new Error('Envie ao menos um campo válido para atualizar.');
        }

        // 3. Sanitiza e valida os campos enviados no PATCH
        if (dadosAtualizacao.nome !== undefined) {
            if (typeof dadosAtualizacao.nome !== 'string' || dadosAtualizacao.nome.trim() === '') {
                throw new Error('O nome da categoria não pode ser vazio.');
            }
            dadosAtualizacao.nome = dadosAtualizacao.nome.trim();
        }

        if (dadosAtualizacao.status !== undefined) {
            const statusFormatado = String(dadosAtualizacao.status).toUpperCase();
            if (!['ATIVO', 'INATIVO'].includes(statusFormatado)) {
                throw new Error('O status deve ser ATIVO ou INATIVO.');
            }
            dadosAtualizacao.status = statusFormatado;
        }

        // 4. Atualiza e trata retorno nulo (404)
        const categoriaAtualizada = await categoriaRepository.atualizar(idNumerico, dadosAtualizacao);

        if (!categoriaAtualizada) {
            const erro = new Error('Categoria não encontrada.');
            erro.statusCode = 404;
            throw erro;
        }

        return categoriaAtualizada;
    }

    async deletarCategoria(id) {
        // 1. Valida o ID numérico
        const idNumerico = Number(id);
        if (!id || !Number.isInteger(idNumerico) || idNumerico < 1) {
            throw new Error('Formato de ID inválido. O ID deve ser um número inteiro válido.');
        }

        // 2. Verifica existência e estado atual antes de inativar
        const categoriaExistente = await categoriaRepository.buscarPorId(idNumerico);

        if (!categoriaExistente) {
            const erro = new Error('Categoria não encontrada.');
            erro.statusCode = 404;
            throw erro;
        }

        if (categoriaExistente.status === 'INATIVO') {
            throw new Error('Esta categoria já se encontra inativa.');
        }

        // 3. Realiza a exclusão lógica
        return await categoriaRepository.deletar(idNumerico);
    }
}

module.exports = new CategoriaService();