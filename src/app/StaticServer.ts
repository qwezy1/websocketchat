import http from "http";
import fs from "fs";
import path from "path";

export class StaticServer {
  constructor(private publicDir: string) {}

  createServer() {
    return http.createServer((req, res) => {
      let filePath = path.join(this.publicDir, req.url === "/" ? "index.html" : req.url || "");
      const ext = path.extname(filePath);
      const mime: Record<string, string> = {
        ".html": "text/html",
        ".css": "text/css",
        ".js": "text/javascript",
      };

      fs.readFile(filePath, (err, content) => {
        if (err) {
          res.writeHead(404);
          res.end("Not found");
          return;
        }
        res.writeHead(200, { "Content-Type": mime[ext] || "text/plain" });
        res.end(content);
      });
    });
  }
}
