const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const itemSchema = new mongoose.Schema({
    nome: {
        type: String,
        required: true,
        trim: true
    },
    quantidade: {
        type: Number,
        required: true,
        default: 0
    },
    preco: {
        type: Number,
        required: true
    },
    categoria: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Categoria',
        required: true
    },
    status: {
        type: String,
        enum: ['ATIVO', 'INATIVO'],
        default: 'ATIVO'
    }
}, {
    timestamps: true,
    toJSON: {
        transform: function (doc, ret) {
            delete ret._id;
            delete ret.__v;
            return ret;
        }
    }
});

itemSchema.plugin(AutoIncrement, {id: 'item_id', inc_field: 'id'});

module.exports = mongoose.model('Item', itemSchema);