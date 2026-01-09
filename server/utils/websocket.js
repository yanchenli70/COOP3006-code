// WebSocket 工具模块
let clients = new Set();
let wss = null;

export const setWebSocketServer = (server) => {
  wss = server;
};

export const getWebSocketServer = () => {
  return wss;
};

export const addClient = (ws) => {
  clients.add(ws);
  console.log(`Client connected. Total: ${clients.size}`);
};

export const removeClient = (ws) => {
  clients.delete(ws);
  console.log(`Client disconnected. Total: ${clients.size}`);
};

export const broadcast = (data) => {
  const message = JSON.stringify(data);
  let sentCount = 0;
  
  clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(message);
      sentCount++;
    }
  });
  
  console.log(`Broadcasting to ${sentCount} client(s):`, data);
};

