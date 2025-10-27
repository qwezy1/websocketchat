import WebSocket from "ws";
import { Status, OutgoingMessage } from "./types";

export class Participant {
  public id: string;
  public name: string;
  public status: Status;
  public ws: WebSocket;

  constructor(id: string, name: string, status: Status, ws: WebSocket) {
    this.id = id;
    this.name = name;
    this.status = status;
    this.ws = ws;
  }

  send(msg: OutgoingMessage) {
    if (this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    }
  }
}
