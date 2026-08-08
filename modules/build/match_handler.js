"use strict";
const matchInit = (ctx, logger, nk, params) => {
    return {
        state: { presences: {} },
        tickRate: 20, // 20 ticks por segundo para sincronización de red
        label: 'snake_match'
    };
};
const matchJoinAttempt = (ctx, logger, nk, dispatcher, tick, state, presence, metadata) => {
    return {
        state,
        accept: Object.keys(state.presences).length < 40
    };
};
const matchJoin = (ctx, logger, nk, dispatcher, tick, state, presences) => {
    presences.forEach(p => {
        state.presences[p.userId] = p;
    });
    return { state };
};
const matchLeave = (ctx, logger, nk, dispatcher, tick, state, presences) => {
    presences.forEach(p => {
        delete state.presences[p.userId];
    });
    return { state };
};
const matchLoop = (ctx, logger, nk, dispatcher, tick, state, messages) => {
    // Retransmitir mensajes de posición de un jugador a todos los demás
    messages.forEach(msg => {
        // Op Codes: 1: Posición, 2: Comer Orbe, 3: Morir
        dispatcher.broadcastMessage(msg.opCode, msg.data, null, msg.sender);
    });
    return { state };
};
const matchTerminate = (ctx, logger, nk, dispatcher, tick, state, graceSeconds) => {
    return { state };
};
const matchSignal = (ctx, logger, nk, dispatcher, tick, state, data) => {
    return { state, data };
};
