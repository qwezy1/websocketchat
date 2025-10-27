import { WebSocketServer } from "ws";
import WebSocket from "ws";
import { Participant } from "./Participant";
import { Room } from "./Room";
import { IncomingMessage } from "./types";
import http from "http";

export class ChatServer {
  private rooms: Map<string, Room> = new Map();
  private clients: Map<string, Participant> = new Map();
  private wss: WebSocketServer;

  constructor(server: http.Server) {
    this.wss = new WebSocketServer({ server });
    this.wss.on("connection", (ws) => this.handleConnection(ws));
    console.log("[ChatServer] WebSocket ready");
  }

  private handleConnection(ws: WebSocket) {
    const id = this.id();
    console.log(`[WS] Connection ${id}`);

    ws.on("message", (raw) => {
      try {
        const msg: IncomingMessage = JSON.parse(String(raw));
        this.handleMessage(id, ws, msg);
      } catch {
        ws.send(JSON.stringify({ type: "error", payload: "Invalid message" }));
      }
    });

    ws.on("close", () => this.leave(id));
  }

  private handleMessage(id: string, ws: WebSocket, msg: IncomingMessage) {
    switch (msg.type) {
      case "joinRoom":
        return this.join(id, ws, msg.payload);
      case "leaveRoom":
        return this.leave(id);
      case "changeStatus":
        return this.changeStatus(id, msg.payload.status);
      case "roomMessage":
        return this.message(id, msg.payload.text);
      default:
        ws.send(JSON.stringify({ type: "error", payload: "Unknown type" }));
    }
  }

  private join(id: string, ws: WebSocket, p: any) {
    const { name, room: roomName, status } = p;
    if (!name || !roomName) return ws.send(JSON.stringify({ type: "error", payload: "name/room required" }));

    let room = this.rooms.get(roomName);
    if (!room) {
      room = new Room(roomName);
      this.rooms.set(roomName, room);
      console.log(`[Room] Created "${roomName}"`);
    }

    if (!room.add(new Participant(id, name, status ?? "Online", ws))) {
      ws.send(JSON.stringify({ type: "joinError", payload: "Room full" }));
      return;
    }

    this.clients.set(id, new Participant(id, name, status ?? "Online", ws));

    ws.send(JSON.stringify({ type: "joined", payload: { room: roomName, you: { id, name, status }, participants: room.snapshot() } }));
    room.broadcast({ type: "notification", payload: { message: `${name} joined`, kind: "join" } }, id);
    room.broadcast({ type: "participantsUpdate", payload: room.snapshot() });
  }

  private leave(id: string) {
    const participant = this.clients.get(id);
    if (!participant) return;
    const room = this.findRoom(id);
    if (!room) return;

    room.remove(id);
    this.clients.delete(id);
    room.broadcast({ type: "notification", payload: { message: `${participant.name} left`, kind: "leave" } });
    room.broadcast({ type: "participantsUpdate", payload: room.snapshot() });

    if (room.isEmpty()) {
      this.rooms.delete(room.name);
      console.log(`[Room] "${room.name}" deleted (empty)`);
    }
  }

  private changeStatus(id: string, status: string) {
    const participant = this.clients.get(id);
    const room = this.findRoom(id);
    if (!participant || !room) return;
    participant.status = status;
    room.broadcast({ type: "notification", payload: { message: `${participant.name} is now ${status}` } });
    room.broadcast({ type: "participantsUpdate", payload: room.snapshot() });
  }

  private message(id: string, text: string) {
    const participant = this.clients.get(id);
    const room = this.findRoom(id);
    if (!participant || !room || !text) return;
    const msg = { from: participant.name, text, ts: new Date().toISOString() };
    room.broadcast({ type: "roomMessage", payload: msg });
  }

  private findRoom(id: string): Room | undefined {
    return Array.from(this.rooms.values()).find((r) =>
      r.snapshot().some((p) => p.id === id)
    );
  }

  private id(): string {
    return Math.random().toString(36).slice(2, 9);
  }
}
