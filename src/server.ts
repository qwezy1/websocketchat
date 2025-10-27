import path from "path";
import { StaticServer } from "./app/StaticServer";
import { ChatServer } from "./app/ChatServer";

const PORT = 8080;
const publicDir = path.join(__dirname, "public");

const staticServer = new StaticServer(publicDir);
const httpServer = staticServer.createServer();

new ChatServer(httpServer);

httpServer.listen(PORT, () => {
  console.log(`[Server] Listening at http://localhost:${PORT}`);
});
