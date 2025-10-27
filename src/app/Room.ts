import { Participant } from "./Participant";
import { OutgoingMessage } from "./types";

export class Room {
  public name: string;
  private participants: Map<string, Participant> = new Map();
  static MAX = 10;

  constructor(name: string) {
    this.name = name;
  }

  add(p: Participant): boolean {
    if (this.participants.size >= Room.MAX) return false;
    this.participants.set(p.id, p);
    return true;
  }

  remove(id: string) {
    this.participants.delete(id);
  }

  broadcast(msg: OutgoingMessage, exceptId?: string) {
    for (const p of this.participants.values()) {
      if (p.id !== exceptId) p.send(msg);
    }
  }

  snapshot() {
    return Array.from(this.participants.values()).map((p) => ({
      id: p.id,
      name: p.name,
      status: p.status,
    }));
  }

  isEmpty() {
    return this.participants.size === 0;
  }
}
