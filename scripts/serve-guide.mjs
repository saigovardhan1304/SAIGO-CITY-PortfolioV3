import { createServer } from "node:http";
import handler from "../api/guide.mjs";
createServer((req, res) => {
  if (req.url?.split("?")[0] === "/api/guide") void handler(req, res);
  else {
    res.writeHead(404);
    res.end();
  }
}).listen(4174, "127.0.0.1", () =>
  console.log("Optional guide service listening on http://127.0.0.1:4174"),
);
