// WebSocket 连接初始化
export function initWS() {
  const wsUrl = import.meta.env.DEV ? 'ws://localhost:4000' : `ws://${window.location.hostname}:4000`;
  
  const ws = new WebSocket(wsUrl);

  ws.onopen = () => {
    console.log('WebSocket connected');
  };

  ws.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);
      // 通过自定义事件分发消息
      window.dispatchEvent(new CustomEvent('ws-message', { detail: msg }));
    } catch (error) {
      console.error('Failed to parse WebSocket message:', error);
    }
  };

  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
  };

  ws.onclose = () => {
    console.log('WebSocket closed, reconnecting...');
    setTimeout(() => initWS(), 3000);
  };
}

