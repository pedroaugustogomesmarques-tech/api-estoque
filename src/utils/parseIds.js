function parseIds(valor) {
    const partes = String(valor).split(',');

    const ids = partes.map((parte) => {
        const trimmed = parte.trim();
        const numero = Number(trimmed);

        if (!trimmed || !Number.isInteger(numero) || numero <= 0) {
            const erro = new Error('Parâmetro id inválido. Informe números inteiros positivos separados por vírgula.');
            erro.statusCode = 400;
            throw erro;
        }

        return numero;
    });

    return ids;
}

module.exports = parseIds;