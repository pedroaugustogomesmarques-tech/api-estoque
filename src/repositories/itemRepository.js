const Item = require('../models/Item');

class ItemRepository {
    async criar(dados) {
        const novoItem = await Item.create(dados);
        return await novoItem.populate('categoria', 'id nome -_id');
    }
    
    async listar() {
        return await Item.find().populate('categoria', 'id nome -_id');
    }
    
    async buscarPorId(id) {
      return await Item.findOne({ id: Number(id) }).populate('categoria', 'id nome -_id');
    }
    
    async atualizar(id, dados) {
        return await Item.findOneAndUpdate(
            { id: Number(id) },
            dados,
            { new: true, runValidators: true }
        ).populate('categoria', 'id nome -_id');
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