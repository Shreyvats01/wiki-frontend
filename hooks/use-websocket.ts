import { useEffect, useRef, useState, useCallback } from "react";
import { ActiveMember, ClientEvent, ServerEvent } from "@/lib/types";

export interface NormalizedMessage {
  id: string;
  user: string;
  content: string;
  createdAt: string;
  isSystem: boolean;
  parentId: string | null;
}

export function useRoomWebSocket(roomId: string, enabled = true) {
  const wsRef = useRef<WebSocket | null>(null);
  const [messages, setMessages] = useState<NormalizedMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Record<string, boolean>>({});
  const [onlineUsers, setOnlineUsers] = useState<ActiveMember[]>([]);

  // Use a ref for throttle to avoid re-renders
  const lastTypingSent = useRef<number>(0);

  useEffect(() => {
    if (!enabled || !roomId || roomId === "undefined") {
      return;
    }

    let isActive = true;
    let reconnectTimer: NodeJS.Timeout;
    let pingInterval: NodeJS.Timeout;
    
    let wsBaseUrl = process.env.NEXT_PUBLIC_WS_BASE_URL || "ws://localhost:3000/api";
    wsBaseUrl = wsBaseUrl.replace(/\/$/, "");
    
    const wsUrl = `${wsBaseUrl}/room/${roomId}`;

    function connect() {
      if (!isActive) return;
      
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        if (!isActive) {
          ws.close();
          return;
        }
        setIsConnected(true);
        
        // Explicitly request active members on connect
        const activeMembersEvent: ClientEvent = { event: "ActiveMembers", payload: null };
        ws.send(JSON.stringify(activeMembersEvent));

        pingInterval = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN && isActive) {
            const pingEvent: ClientEvent = { event: "Ping", payload: null };
            ws.send(JSON.stringify(pingEvent));
          }
        }, 30000);
      };

      ws.onmessage = (event) => {
        if (!isActive) return;
        try {
          const data: ServerEvent = JSON.parse(event.data);
          
          switch (data.event) {
            case "ActiveMembers":
              setOnlineUsers(data.payload);
              break;

            case "History":
              const normalizedHistory: NormalizedMessage[] = data.payload.map((msg) => ({
                id: msg.id,
                user: msg.user_name,
                content: msg.content,
                createdAt: msg.created_at,
                isSystem: false,
                parentId: msg.parent_id,
              }));

              setMessages((prev) => {
                const combined = [...normalizedHistory, ...prev];
                const seen = new Set();
                return combined
                  .filter((msg) => {
                    if (seen.has(msg.id)) return false;
                    seen.add(msg.id);
                    return true;
                  })
                  .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
              });
              break;

            case "ChatMessage":
              const chatMsg = data.payload;
              setMessages((prev) => {
                if (prev.some(m => m.id === chatMsg.id)) return prev;
                return [...prev, {
                  id: chatMsg.id,
                  user: chatMsg.user_name,
                  content: chatMsg.content,
                  createdAt: chatMsg.created_at,
                  isSystem: false,
                  parentId: chatMsg.parent_id,
                }];
              });
              break;

            case "Presence":
              const { user, kind } = data.payload;
              const action = "Join" in kind ? "joined" : "left";

              setMessages((prev) => [...prev, {
                id: `sys-${Date.now()}-${user}`,
                user: "System",
                content: `${user} ${action} the room`,
                createdAt: new Date().toISOString(),
                isSystem: true,
                parentId: null,
              }]);
              break;

            case "Typing":
              const { username, is_typing } = data.payload;
              setTypingUsers((prev) => ({
                ...prev,
                [username]: is_typing,
              }));
              break;
          }
        } catch (error) {
          console.error("WS parse error:", error);
        }
      };

      ws.onclose = () => {
        if (!isActive) return;
        setIsConnected(false);
        clearInterval(pingInterval);
        reconnectTimer = setTimeout(connect, 3000);
      };

      ws.onerror = () => ws.close();
    }

    connect();

    return () => {
      isActive = false;
      clearTimeout(reconnectTimer);
      clearInterval(pingInterval);
      if (wsRef.current) wsRef.current.close();
    };
  }, [enabled, roomId]);

  const sendMessage = useCallback((content: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({ event: "ChatSend", payload: { content, parent_id: null } }),
      );
    }
  }, []);

  const sendTyping = useCallback((isTyping: boolean) => {
    const now = Date.now();
    // Throttle typing events to once every 2 seconds unless it's stopping
    if (!isTyping || now - lastTypingSent.current > 2000) {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ event: "Typing", payload: { is_typing: isTyping } }));
        lastTypingSent.current = now;
      }
    }
  }, []);

  return {
    messages: enabled ? messages : [],
    isConnected: enabled ? isConnected : false,
    typingUsers: Object.entries(typingUsers)
      .filter(([, typing]) => typing)
      .map(([u]) => u),
    onlineUsers: enabled ? onlineUsers : [],
    sendMessage,
    sendTyping,
  };
}
