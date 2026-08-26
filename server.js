const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");
const { WebSocketServer } = require("ws");

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = parseInt(process.env.PORT || "3000", 10);
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error("Error occurred handling", req.url, err);
      res.statusCode = 500;
      res.end("internal server error");
    }
  });

  const wss = new WebSocketServer({ noServer: true });

  let allSymbols = [];

  // Fetch all symbols from our own API to know which ones to update
  async function loadSymbols() {
    try {
      const res = await fetch(`http://localhost:${port}/api/stocks`);
      const stocks = await res.json();
      allSymbols = stocks.map((s) => ({ symbol: s.symbol, lastPrice: s.lastPrice, volume: s.volume }));
      console.log(`[WebSocket] Loaded ${allSymbols.length} symbols for live updates.`);
    } catch (e) {
      console.log("[WebSocket] Waiting for API to be ready...");
      setTimeout(loadSymbols, 2000);
    }
  }

  loadSymbols();

  wss.on("connection", (ws) => {
    console.log("WebSocket connected!");

    const interval = setInterval(() => {
      if (allSymbols.length === 0) return;

      // Pick 200 random stocks to update every second
      const updates = [];
      for (let i = 0; i < 200; i++) {
        const stock = allSymbols[Math.floor(Math.random() * allSymbols.length)];
        
        // Random price fluctuation between -1% and +1%
        const changePercent = (Math.random() * 2 - 1) * 0.01;
        const newPrice = stock.lastPrice * (1 + changePercent);
        stock.lastPrice = newPrice; // store it for next fluctuation

        updates.push({
          symbol: stock.symbol,
          price: newPrice,
          volume: stock.volume + Math.floor(Math.random() * 1000), // add random volume
          updatedAt: Date.now(),
        });
      }

      ws.send(JSON.stringify({ type: "PRICE_UPDATE", updates }));
    }, 1000);

    ws.on("close", () => {
      console.log("WebSocket disconnected");
      clearInterval(interval);
    });
  });

  server.on("upgrade", (req, socket, head) => {
    const { pathname } = parse(req.url || "/", true);

    if (pathname === "/realtime") {
      wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit("connection", ws, req);
      });
    } else {
      socket.destroy();
    }
  });

  server.listen(port, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
  });
});
