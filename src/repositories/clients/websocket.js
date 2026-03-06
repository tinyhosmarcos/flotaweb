let clientCheckList
let clientBallot

export const getWebSocketCheckList = () => {
    if (clientCheckList) {
        return clientCheckList;
    }
    clientCheckList = new WebSocket(process.env.VUE_APP_WS_CHECKLIST)
    return clientCheckList
}

export const getWebSocketBallot = () => {
    if (clientBallot) {
        return clientBallot;
    }
    clientBallot = new WebSocket(process.env.VUE_APP_WS_BALLOT)
    return clientBallot
}