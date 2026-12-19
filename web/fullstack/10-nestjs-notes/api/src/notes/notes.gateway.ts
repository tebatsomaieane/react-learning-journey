import { WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import { Server } from "socket.io";

@WebSocketGateway({ cors: { origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" } })
export class NotesGateway {
  @WebSocketServer()
  server!: Server;

  emitChange(action: "created" | "updated" | "deleted", payload: unknown) {
    this.server?.emit("notes:changed", { action, payload });
  }
}
