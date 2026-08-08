"use strict";
function matchInit(ctx, logger, nk, params) {
    return {
        state: { presences: {} },
        tickRate: 20, // 20 ticks por segundo para sincronización de red
        label: 'snake_match'
    };
}
;
function matchJoinAttempt(ctx, logger, nk, dispatcher, tick, state, presence, metadata) {
    return {
        state,
        accept: Object.keys(state.presences).length < 40
    };
}
;
function matchJoin(ctx, logger, nk, dispatcher, tick, state, presences) {
    presences.forEach(p => {
        state.presences[p.userId] = p;
    });
    return { state };
}
;
function matchLeave(ctx, logger, nk, dispatcher, tick, state, presences) {
    presences.forEach(p => {
        delete state.presences[p.userId];
    });
    return { state };
}
;
function matchLoop(ctx, logger, nk, dispatcher, tick, state, messages) {
    // Retransmitir mensajes de posición de un jugador a todos los demás
    messages.forEach(msg => {
        // Op Codes: 1: Posición, 2: Comer Orbe, 3: Morir
        dispatcher.broadcastMessage(msg.opCode, msg.data, null, msg.sender);
    });
    return { state };
}
;
function matchTerminate(ctx, logger, nk, dispatcher, tick, state, graceSeconds) {
    return { state };
}
;
function matchSignal(ctx, logger, nk, dispatcher, tick, state, data) {
    return { state, data };
}
;
function rpcFindOrCreateMatch(ctx, logger, nk, payload) {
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
}
function InitModule(ctx, logger, nk, initializer) {
    // Registrar el manejador de partidas
    initializer.registerMatch('snake_match', {
        matchInit: matchInit,
        matchJoinAttempt: matchJoinAttempt,
        matchJoin: matchJoin,
        matchLeave: matchLeave,
        matchLoop: matchLoop,
        matchTerminate: matchTerminate,
        matchSignal: matchSignal
    });
    // Registrar RPC para búsqueda de salas dinámicas
    initializer.registerRpc('find_or_create_match', rpcFindOrCreateMatch);
    logger.info('Módulo Snake.io inicializado');
}
