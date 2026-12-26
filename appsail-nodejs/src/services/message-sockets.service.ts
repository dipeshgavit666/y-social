import type { WebSocket } from "ws";

const sockets = new Map<string, Set<WebSocket>>();

export function addMessageSocket(userId: string, socket: WebSocket) {
  const userSockets = sockets.get(userId) ?? new Set<WebSocket>();
  userSockets.add(socket);
  sockets.set(userId, userSockets);
  socket.on("error", () => socket.terminate());
  socket.once("close", () => {
    userSockets.delete(socket);
    if (userSockets.size === 0) sockets.delete(userId);
  });
}

export function publishToUsers(userIds: string[], event: unknown) {
  const payload = JSON.stringify(event);
  for (const userId of userIds) {
    for (const socket of sockets.get(userId) ?? []) {
      if (socket.readyState === socket.OPEN) socket.send(payload);
    }
  }
}
