"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { format } from "date-fns";
import { Loader2, Send, Users, ShieldAlert, Hash } from "lucide-react";

import { useRoomInfo, useRoomMembership, useJoinRoom } from "@/hooks/use-rooms";
import { useRoomWebSocket, NormalizedMessage } from "@/hooks/use-websocket";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function RoomDetailPage() {
  const params = useParams();
  const roomId = params.roomId as string;
  const { data: room, isLoading: roomLoading } = useRoomInfo(roomId);
  const { data: isMember, isLoading: membershipLoading } = useRoomMembership(roomId);
  const joinRoom = useJoinRoom();

  const isReady = !roomLoading && !membershipLoading;

  if (!isReady) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#5E6AD2]" />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="glass-panel rounded-[2rem] p-10 text-center">
        <h2 className="text-xl font-semibold text-foreground">Room not found</h2>
        <p className="mt-2 text-sm text-foreground/60">This room might have been deleted or doesn't exist.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto">
      <header className="glass-panel flex items-center justify-between rounded-t-3xl p-4 sm:p-6 border-b-0 rounded-b-none mb-1">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] overflow-hidden">
            {room.profile_pic ? (
              <img src={room.profile_pic} alt={room.name} className="h-full w-full object-cover" />
            ) : (
              <Hash className="h-5 w-5 text-[#9BA9FF]" />
            )}
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-foreground">{room.name}</h1>
            <p className="text-xs text-foreground/50 max-w-md truncate">
              {room.description || "No description provided."}
            </p>
          </div>
        </div>
      </header>

      {isMember === false ? (
        <div className="glass-panel flex-1 flex flex-col items-center justify-center rounded-b-3xl p-10 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-destructive/20 bg-destructive/10">
            <ShieldAlert className="h-8 w-8 text-destructive" />
          </div>
          <h2 className="mt-6 text-xl font-semibold tracking-tight text-foreground">Membership Required</h2>
          <p className="mt-3 text-base text-foreground/60 max-w-sm">
            You must be a member of this room to view chat history and participate in discussions.
          </p>
          <Button
            onClick={() => joinRoom.mutate(roomId)}
            disabled={joinRoom.isPending}
            className="mt-8 bg-[#5E6AD2] hover:bg-[#6872D9] text-white shadow-[0_0_0_1px_rgba(94,106,210,0.5),0_4px_12px_rgba(94,106,210,0.3)]"
          >
            {joinRoom.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Join Room
          </Button>
        </div>
      ) : (
        <RoomChat roomId={roomId} />
      )}
    </div>
  );
}

function RoomChat({ roomId }: { roomId: string }) {
  const { messages, isConnected, typingUsers, onlineUsers, sendMessage, sendTyping } = useRoomWebSocket(roomId, true);
  const [input, setInput] = React.useState("");
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !isConnected) return;
    sendMessage(input.trim());
    setInput("");
    sendTyping(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
    sendTyping(e.target.value.trim().length > 0);
  };

  return (
    <div className="flex flex-1 overflow-hidden rounded-b-3xl gap-1">
      {/* Chat Area */}
      <div className="glass-panel flex flex-1 flex-col rounded-bl-3xl rounded-br-3xl lg:rounded-br-none overflow-hidden relative">
        {!isConnected && (
          <div className="absolute top-0 inset-x-0 z-10 flex items-center justify-center bg-black/40 backdrop-blur-sm py-1 border-b border-white/5">
            <Loader2 className="mr-2 h-3 w-3 animate-spin text-foreground/60" />
            <span className="text-xs font-medium text-foreground/60">Connecting to chat...</span>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 relative">
          {messages.length === 0 && isConnected && (
            <div className="flex h-full flex-col items-center justify-center text-center opacity-50">
              <MessageSquareText className="h-10 w-10 mb-4" />
              <p className="text-sm">No messages yet. Say hello!</p>
            </div>
          )}

          {messages.map((msg, idx) => {
            const isSystem = msg.isSystem;
            const prevMsg = messages[idx - 1];
            const isSameUser = !isSystem && prevMsg && !prevMsg.isSystem && prevMsg.user === msg.user;
            
            if (isSystem) {
              return (
                <div key={msg.id} className="flex justify-center py-2">
                  <span className="rounded-full bg-white/[0.04] border border-white/5 px-3 py-1 text-[10px] font-medium text-foreground/50 tracking-wide uppercase">
                    {msg.content}
                  </span>
                </div>
              );
            }

            return (
              <div key={msg.id} className={cn("flex flex-col", isSameUser ? "mt-1" : "mt-4")}>
                {!isSameUser && (
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-sm font-semibold text-[#8EA2FF]">{msg.user}</span>
                    <span className="text-[10px] text-foreground/40 font-mono tracking-tighter">
                      {format(new Date(msg.createdAt), "h:mm a")}
                    </span>
                  </div>
                )}
                <div className="rounded-2xl rounded-tl-sm bg-white/[0.04] border border-white/5 px-4 py-2.5 w-fit max-w-[85%] sm:max-w-[75%] text-sm text-foreground/90 leading-relaxed break-words">
                  {msg.content}
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} className="h-4" />
        </div>

        {/* Typing indicator area */}
        <div className="h-6 px-6 flex items-center text-xs text-foreground/50 italic absolute bottom-[72px] left-0 right-0 bg-gradient-to-t from-[#0a0a0c] to-transparent">
          {typingUsers.length > 0 && (
             <span>
               {typingUsers.length === 1 
                 ? `${typingUsers[0]} is typing...` 
                 : `${typingUsers.length} people are typing...`}
             </span>
          )}
        </div>

        <div className="p-4 sm:p-5 bg-black/20 border-t border-white/5">
          <form onSubmit={handleSend} className="relative flex items-center">
            <Input
              value={input}
              onChange={handleInputChange}
              placeholder="Type a message..."
              disabled={!isConnected}
              className="pr-12 bg-white/[0.03] border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.02)] focus-visible:ring-[#5E6AD2] rounded-xl h-11 text-base sm:text-sm"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!isConnected || !input.trim()}
              className="absolute right-1.5 h-8 w-8 bg-[#5E6AD2] hover:bg-[#6872D9] text-white disabled:bg-white/5 disabled:text-foreground/30 transition-all rounded-lg"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>

      {/* Sidebar - Online Users (Desktop only) */}
      <div className="glass-panel hidden lg:flex w-64 flex-col rounded-br-3xl p-5 border-l-0 overflow-hidden">
        <div className="flex items-center gap-2 mb-4">
          <Users className="h-4 w-4 text-foreground/60" />
          <h3 className="eyebrow m-0 text-foreground/60">Active Now — {onlineUsers.length}</h3>
        </div>
        <div className="flex-1 overflow-y-auto space-y-3 pr-2">
          {onlineUsers.map((user) => (
            <div key={user.user_id} className="flex items-center gap-3">
              <div className="relative">
                <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-semibold text-foreground/80">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-[#0a0a0c]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{user.name}</p>
                <p className="text-[10px] text-foreground/50 truncate">@{user.username}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Ensure the local MessageSquareText icon import works properly
import { MessageSquareText } from "lucide-react";
