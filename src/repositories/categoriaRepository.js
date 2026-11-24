const Categoria = require('../models/Categoria');

class CategoriaRepository {
    async criar(dados) {
        return await Categoria.create(dados);
    }

    async listar(skip, limit, filtros = {}) {
        return await Categoria.find(filtros)
            .sort({ id: 1 })   // ordena pelo _id (1 = crescente, do mais antigo pro mais novo)
            .skip(skip)         // pula os documentos das páginas anteriores
            .limit(limit);      // traz no máximo "limit" documentos
    }

    async contar(filtros = {}) {
        return await Categoria.countDocuments(filtros); // total de categorias no banco
    }
    
   async buscarPorId(id) {
    return await Categoria.findOne({id: Number(id)}).populate('itens');
}

    async atualizar(id, dados) {
        return await Categoria.findOneAndUpdate(
            { id: Number(id) },
            dados,
            { new: true, runValidators: true }
        );
    }

    async deletar(id) {
        return await Categoria.findOneAndUpdate(
            { id: Number(id) },
            { status: 'INATIVO' },
            { new: true }
        );
    }
}

module.exports = new CategoriaRepository();