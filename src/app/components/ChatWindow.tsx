import { useEffect, useMemo, useState, useRef } from "react";
import { Link, useParams } from "react-router";
import { Home, Send, ArrowLeft, Loader2, User, Phone, MapPin } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { getAuthUser } from "../lib/auth";

interface Message {
  id: number;
  sender_id: number;
  receiver_id: number;
  msg_content: string;
  sent_at: string;
  senders?: { user_id: number; name: string; email: string };
  receivers?: { user_id: number; name: string; email: string };
}

interface Conversation {
  user_id: number;
  name: string;
  email: string;
  contact_no?: string;
  last_message?: string;
  last_message_time?: string;
}

export function ChatWindow() {
  const { userId } = useParams();
  const currentUser = getAuthUser();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedUser, setSelectedUser] = useState<Conversation | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when messages update
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load conversations
  useEffect(() => {
    const loadConversations = async () => {
      setError("");
      setIsLoading(true);
      try {
        const response = await fetch("/api/chat/conversations", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("roomies_token")}`,
          },
        });
        if (!response.ok) throw new Error("Failed to load conversations");
        const data = await response.json();
        setConversations(data.data || []);

        // If userId is in params, select that user
        if (userId && data.data) {
          const user = data.data.find((u: Conversation) => u.user_id === parseInt(userId));
          if (user) {
            setSelectedUser(user);
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load conversations");
      } finally {
        setIsLoading(false);
      }
    };

    loadConversations();
  }, [userId]);

  // Load messages when user is selected
  useEffect(() => {
    if (!selectedUser) {
      setMessages([]);
      return;
    }

    const loadMessages = async () => {
      try {
        const response = await fetch(
          `/api/chat?other_user_id=${selectedUser.user_id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("roomies_token")}`,
            },
          }
        );
        if (!response.ok) throw new Error("Failed to load messages");
        const data = await response.json();
        setMessages(data.data || []);
      } catch (err) {
        console.error("Failed to load messages:", err);
      }
    };

    loadMessages();
    // Poll for new messages every 2 seconds
    const interval = setInterval(loadMessages, 2000);
    return () => clearInterval(interval);
  }, [selectedUser]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedUser) return;

    setIsSending(true);
    setError("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("roomies_token")}`,
        },
        body: JSON.stringify({
          receiver_id: selectedUser.user_id,
          msg_content: newMessage,
        }),
      });

      if (!response.ok) throw new Error("Failed to send message");
      setNewMessage("");
      
      // Reload messages to show the sent message
      const messagesResponse = await fetch(
        `/api/chat?other_user_id=${selectedUser.user_id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("roomies_token")}`,
          },
        }
      );
      if (messagesResponse.ok) {
        const data = await messagesResponse.json();
        setMessages(data.data || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6]" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <Home className="w-8 h-8 text-[#2563EB]" />
              <span className="text-2xl font-semibold text-gray-900">RoomMate</span>
            </Link>
            <div className="flex items-center gap-4">
              <Link to="/tenant/dashboard">
                <Button variant="outline" className="rounded-xl">
                  Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Chat Layout */}
      <div className="max-w-6xl mx-auto h-[calc(100vh-120px)] flex">
        {/* Conversations Sidebar */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Messages</h2>
            <p className="text-sm text-gray-600">{conversations.length} conversations</p>
          </div>

          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center h-20">
                <Loader2 className="w-6 h-6 animate-spin text-[#2563EB]" />
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                <p className="text-sm">No conversations yet</p>
                <p className="text-xs mt-2">Connect with roommates to start messaging</p>
              </div>
            ) : (
              <div className="space-y-1 p-2">
                {conversations.map((conversation) => (
                  <button
                    key={conversation.user_id}
                    onClick={() => setSelectedUser(conversation)}
                    className={`w-full text-left p-4 rounded-lg transition ${
                      selectedUser?.user_id === conversation.user_id
                        ? "bg-blue-100 border-l-4 border-[#2563EB]"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-300 flex items-center justify-center flex-shrink-0">
                        <User className="w-5 h-5 text-gray-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 truncate">
                          {conversation.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {conversation.last_message || "No messages yet"}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedUser ? (
            <>
              {/* Chat Header */}
              <div className="bg-white border-b border-gray-200 p-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setSelectedUser(null)}
                    className="lg:hidden text-gray-600 hover:text-gray-900"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      {selectedUser.name}
                    </h3>
                    <p className="text-sm text-gray-600">{selectedUser.email}</p>
                  </div>
                </div>
                {selectedUser.contact_no && (
                  <a
                    href={`tel:${selectedUser.contact_no}`}
                    className="flex items-center gap-2 text-[#2563EB] hover:text-[#1d4ed8]"
                  >
                    <Phone className="w-5 h-5" />
                  </a>
                )}
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
                {messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    <p className="text-center">
                      No messages yet. Start the conversation!
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isSentByMe = msg.sender_id === currentUser?.user_id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isSentByMe ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-xs px-4 py-3 rounded-lg ${
                            isSentByMe
                              ? "bg-[#2563EB] text-white rounded-br-none"
                              : "bg-white text-gray-900 border border-gray-200 rounded-bl-none"
                          }`}
                        >
                          <p className="break-words">{msg.msg_content}</p>
                          <p
                            className={`text-xs mt-1 ${
                              isSentByMe ? "text-blue-100" : "text-gray-500"
                            }`}
                          >
                            {new Date(msg.sent_at).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="bg-white border-t border-gray-200 p-6">
                {error && (
                  <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
                    {error}
                  </div>
                )}
                <div className="flex gap-3">
                  <Input
                    placeholder="Type your message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    className="flex-1 rounded-lg"
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={isSending || !newMessage.trim()}
                    className="bg-[#2563EB] hover:bg-[#1d4ed8] rounded-lg px-6"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center mx-auto mb-4">
                  <User className="w-10 h-10 text-gray-600" />
                </div>
                <p className="text-gray-600 text-lg font-medium">
                  Select a conversation to start messaging
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
