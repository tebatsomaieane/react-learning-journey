import { Logger } from "@nestjs/common";
import { ConnectedSocket, OnGatewayConnection, WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { Server, Socket } from "socket.io";

@WebSocketGateway({ cors: { origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" } })
export class NotesGateway implements OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(NotesGateway.name);

  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async handleConnection(@ConnectedSocket() client: Socket) {
    const token = this.readToken(client);
    if (!token) {
      client.disconnect(true);
      return;
    }
    try {
      const payload = await this.jwt.verifyAsync<{ sub: number }>(token, {
        secret: this.config.get<string>("JWT_SECRET") || "dev-only-change-me-to-a-long-random-secret-32-chars",
      });
      const room = this.room(payload.sub);
      client.data.userId = payload.sub;
      await client.join(room);
    } catch (error) {
      this.logger.warn(`Rejected socket ${client.id}: ${(error as Error).message}`);
      client.disconnect(true);
    }
  }

  emitChange(action: "created" | "updated" | "deleted", payload: { ownerId?: number; id?: number }) {
    const ownerId = payload.ownerId;
    if (typeof ownerId !== "number") return;
    this.server?.to(this.room(ownerId)).emit("notes:changed", { action, payload });
  }

  private readToken(client: Socket): string | null {
    const authToken = client.handshake.auth?.token;
    if (typeof authToken === "string" && authToken) return authToken;
    const header = client.handshake.headers.authorization;
    if (typeof header === "string" && header.startsWith("Bearer ")) return header.slice(7);
    return null;
  }

  private room(userId: number) {
    return `user:${userId}`;
  }
}
