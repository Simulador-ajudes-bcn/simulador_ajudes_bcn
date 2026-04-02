const http = require("http");
const fs = require("fs");

const STORAGE_FILE = "server_storage.json";

const server = http.createServer((req, res) => {
  // Set CORS headers to allow requests from any origin
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Handle preflight OPTIONS request
  if (req.method === "OPTIONS") {
    res.writeHead(200);
    res.end();
    return;
  }

  // Handle GET request - return stored data
  if (req.method === "GET") {
    try {
      if (fs.existsSync(STORAGE_FILE)) {
        const fileData = fs.readFileSync(STORAGE_FILE, "utf8");
        const storedData = JSON.parse(fileData);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(storedData));
      } else {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "No data stored yet" }));
      }
    } catch (error) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Error reading storage file" }));
    }
    return;
  }

  // Handle POST request - store the data
  if (req.method === "POST") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      try {
        const jsonData = JSON.parse(body);
        fs.writeFileSync(STORAGE_FILE, JSON.stringify(jsonData, null, 2));
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({}));
      } catch (error) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            success: false,
            message: "Invalid JSON data",
          }),
        );
      }
    });

    return;
  }

  // Handle other methods
  res.writeHead(405, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Method not allowed" }));
});

const PORT = 3004;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log("Endpoints:");
  console.log("  GET  / - Retrieve stored JSON data");
  console.log("  POST / - Store JSON data (send JSON in request body)");
});
