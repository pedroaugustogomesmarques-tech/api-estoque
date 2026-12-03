function criarItemDto(dados = {}) {
    const dto = {};

    if (dados.nome !== undefined) {
        dto.nome = dados.nome;
    }

    if (dados.quantidade !== undefined) {
        dto.quantidade = dados.quantidade;
    }

    if (dados.preco !== undefined) {
        dto.preco = dados.preco;
    }

    if (dados.categoriaId !== undefined) {
        dto.categoriaId = dados.categoriaId;
    }

    return dto;
}

function atualizarItemDto(dados = {}) {
    const dto = {};

    if (dados.nome !== undefined) {
        dto.nome = dados.nome;
    }

    if (dados.preco !== undefined) {
        dto.preco = dados.preco;
    }

    if (dados.categoriaId !== undefined) {
        dto.categoriaId = dados.categoriaId;
    }

    if (dados.status !== undefined) {
        dto.status = dados.status;
    }

    return dto;
}

module.exports = {
    criarItemDto,
    atualizarItemDto
};