function criarCategoriaDto(dados = {}) {
    const dto = {};

    if (dados.nome !== undefined) {
        dto.nome = dados.nome;
    }

    return dto;
}

function atualizarCategoriaDto(dados = {}) {
    const dto = {};

    if (dados.nome !== undefined) {
        dto.nome = dados.nome;
    }

    if (dados.status !== undefined) {
        dto.status = dados.status;
    }

    return dto;
}

module.exports = {
    criarCategoriaDto,
    atualizarCategoriaDto
};