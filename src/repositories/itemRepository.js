const Item = require('../models/Item');

class ItemRepository {
    async criar(dados) {
        return await Item.create(dados);
    }
    
    async listar() {
        return await Item.find().populate('categoria');
    }
    
    async buscarPorId(id) {
       return await Item.findOne({ id: Number(id) }).populate('categoria');
    }
    
    async atualizar(id, dados) {
        return await Item.findOneAndUpdate(
            { id: Number(id) },
            dados,
            { new: true, runValidators: true }
        ).populate('categoria');
    }
    
    async deletar(id) {
        return await Item.findOneAndUpdate(
            { id: Number(id) },
            { status: 'INATIVO' },
            { new: true }
        );
    }
}

module.exports = new ItemRepository();