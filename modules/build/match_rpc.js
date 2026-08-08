"use strict";
const rpcFindOrCreateMatch = (ctx, logger, nk, payload) => {
    const limit = 40;
    const minPlayers = 1;
    const maxPlayers = limit - 1; // Buscamos salas que tengan entre 1 y 39 para llenarlas
    // Consultar partidas activas de tipo 'snake_match'
    const matches = nk.matchList(limit, true, 'snake_match', minPlayers, maxPlayers);
    if (matches.length > 0) {
        // Encontrar la que tenga más jugadores pero sin pasarse del límite
        matches.sort((a, b) => b.size - a.size);
        logger.info('Uniéndose a partida existente: %s con %d jugadores', matches[0].matchId, matches[0].size);
        return JSON.stringify({ matchId: matches[0].matchId });
    }
    // Si no hay salas con cupo, crear una nueva
    const matchId = nk.matchCreate('snake_match', { fast: true });
    logger.info('Creando nueva partida: %s', matchId);
    return JSON.stringify({ matchId });
};
