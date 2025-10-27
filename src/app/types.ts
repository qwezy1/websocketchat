export type Status = "Online" | "Busy" | "Away" | string;

export interface IncomingMessage {
  type: string;
  payload?: any;
}

export interface OutgoingMessage {
  type: string;
  payload?: any;
}
