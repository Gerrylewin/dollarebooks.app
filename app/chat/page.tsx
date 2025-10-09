"use client"

import { useState, useEffect, useRef } from "react"
import { useSearchParams } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { createClient } from "@/lib/supabase/client"
import { Send, Users, Hash, User } from "lucide-react"
import type { RealtimeChannel } from "@supabase/supabase-js"

type Message = {
  id: string
  content: string
  sender_id: string
  sender_name: string
  recipient_id?: string
  recipient_name?: string
  channel_id?: string
  is_private: boolean
  book_id?: string
  created_at: string
}

type Channel = {
  id: string
  name: string
  description: string
  is_public: boolean
  unread_count?: number
}

type PrivateChat = {
  user_id: string
  user_name: string
  last_message?: string
  unread_count?: number
}

export default function ChatPage() {
  const searchParams = useSearchParams()
  const preselectedUserId = searchParams.get("user")

  const [messages, setMessages] = useState<Message[]>([])
  const [channels, setChannels] = useState<Channel[]>([])
  const [privateChats, setPrivateChats] = useState<PrivateChat[]>([])
  const [activeChannel, setActiveChannel] = useState<string>("general")
  const [activePrivateChat, setActivePrivateChat] = useState<string | null>(preselectedUserId)
  const [messageInput, setMessageInput] = useState("")
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string } | null>(null)
  const [onlineUsers, setOnlineUsers] = useState<number>(0)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const realtimeChannelRef = useRef<RealtimeChannel | null>(null)
  const supabase = createClient()

  useEffect(() => {
    if (!supabase) return

    // Get current user
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        supabase
          .from("profiles")
          .select("display_name")
          .eq("id", user.id)
          .single()
          .then(({ data }) => {
            setCurrentUser({
              id: user.id,
              name: data?.display_name || user.email || "Anonymous",
            })
          })
      }
    })

    // Load channels
    loadChannels()

    if (preselectedUserId) {
      loadMessages("", true, preselectedUserId)
    } else {
      loadMessages("general")
    }

    // Subscribe to realtime messages
    const channel = supabase
      .channel("public-messages")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          const newMessage = payload.new as Message
          setMessages((prev) => [...prev, newMessage])
        },
      )
      .subscribe()

    realtimeChannelRef.current = channel

    return () => {
      if (realtimeChannelRef.current) {
        supabase.removeChannel(realtimeChannelRef.current)
      }
    }
  }, [supabase, preselectedUserId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const loadChannels = async () => {
    if (!supabase) return

    const { data } = await supabase.from("channels").select("*").eq("is_public", true).order("name")

    if (data) {
      setChannels(data)
    }
  }

  const loadMessages = async (channelName: string, isPrivate = false, recipientId?: string) => {
    if (!supabase || !currentUser) return

    if (isPrivate && recipientId) {
      // Load private messages
      const { data } = await supabase
        .from("messages")
        .select(
          `
          *,
          sender:profiles!messages_sender_id_fkey(display_name),
          recipient:profiles!messages_recipient_id_fkey(display_name)
        `,
        )
        .eq("is_private", true)
        .or(`sender_id.eq.${currentUser.id},recipient_id.eq.${currentUser.id}`)
        .or(`sender_id.eq.${recipientId},recipient_id.eq.${recipientId}`)
        .order("created_at", { ascending: true })

      if (data) {
        setMessages(
          data.map((msg: any) => ({
            ...msg,
            sender_name: msg.sender?.display_name || "Anonymous",
            recipient_name: msg.recipient?.display_name || "Anonymous",
          })),
        )
      }
    } else {
      // Load channel messages
      const { data: channelData } = await supabase.from("channels").select("id").eq("name", channelName).single()

      if (channelData) {
        const { data } = await supabase
          .from("messages")
          .select(
            `
            *,
            sender:profiles!messages_sender_id_fkey(display_name)
          `,
          )
          .eq("channel_id", channelData.id)
          .eq("is_private", false)
          .order("created_at", { ascending: true })

        if (data) {
          setMessages(
            data.map((msg: any) => ({
              ...msg,
              sender_name: msg.sender?.display_name || "Anonymous",
            })),
          )
        }
      }
    }
  }

  const sendMessage = async () => {
    if (!supabase || !currentUser || !messageInput.trim()) return

    if (activePrivateChat) {
      // Send private message
      await supabase.from("messages").insert({
        sender_id: currentUser.id,
        recipient_id: activePrivateChat,
        content: messageInput,
        is_private: true,
      })
    } else {
      // Send channel message
      const { data: channelData } = await supabase.from("channels").select("id").eq("name", activeChannel).single()

      if (channelData) {
        await supabase.from("messages").insert({
          sender_id: currentUser.id,
          channel_id: channelData.id,
          content: messageInput,
          is_private: false,
        })
      }
    }

    setMessageInput("")
  }

  const handleChannelChange = (channelName: string) => {
    setActiveChannel(channelName)
    setActivePrivateChat(null)
    loadMessages(channelName)
  }

  const handlePrivateChatChange = (userId: string) => {
    setActivePrivateChat(userId)
    setActiveChannel("")
    loadMessages("", true, userId)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="mb-2 text-4xl font-bold text-foreground">Community Chat</h1>
          <p className="text-lg text-muted-foreground">Connect with readers and authors</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
          {/* Sidebar */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Channels</span>
                <Badge variant="secondary" className="gap-1">
                  <Users className="h-3 w-3" />
                  {onlineUsers}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="channels" className="w-full">
                <TabsList className="w-full">
                  <TabsTrigger value="channels" className="flex-1">
                    <Hash className="mr-1 h-4 w-4" />
                    Channels
                  </TabsTrigger>
                  <TabsTrigger value="direct" className="flex-1">
                    <User className="mr-1 h-4 w-4" />
                    Direct
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="channels" className="space-y-2">
                  {channels.map((channel) => (
                    <button
                      key={channel.id}
                      onClick={() => handleChannelChange(channel.name)}
                      className={`w-full rounded-lg p-3 text-left transition-colors ${
                        activeChannel === channel.name && !activePrivateChat
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-muted"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Hash className="h-4 w-4" />
                        <span className="font-medium">{channel.name}</span>
                      </div>
                      {channel.description && (
                        <p className="mt-1 text-xs opacity-80 line-clamp-1">{channel.description}</p>
                      )}
                    </button>
                  ))}
                </TabsContent>

                <TabsContent value="direct" className="space-y-2">
                  {privateChats.length === 0 ? (
                    <div className="py-8 text-center text-sm text-muted-foreground">No private conversations yet</div>
                  ) : (
                    privateChats.map((chat) => (
                      <button
                        key={chat.user_id}
                        onClick={() => handlePrivateChatChange(chat.user_id)}
                        className={`w-full rounded-lg p-3 text-left transition-colors ${
                          activePrivateChat === chat.user_id ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4" />
                            <span className="font-medium">{chat.user_name}</span>
                          </div>
                          {chat.unread_count && chat.unread_count > 0 && (
                            <Badge variant="destructive" className="h-5 w-5 rounded-full p-0 text-xs">
                              {chat.unread_count}
                            </Badge>
                          )}
                        </div>
                        {chat.last_message && (
                          <p className="mt-1 text-xs opacity-80 line-clamp-1">{chat.last_message}</p>
                        )}
                      </button>
                    ))
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Chat Area */}
          <Card className="flex flex-col">
            <CardHeader className="border-b">
              <CardTitle className="flex items-center gap-2">
                {activePrivateChat ? (
                  <>
                    <User className="h-5 w-5" />
                    <span>Private Chat</span>
                  </>
                ) : (
                  <>
                    <Hash className="h-5 w-5" />
                    <span>{activeChannel}</span>
                  </>
                )}
              </CardTitle>
            </CardHeader>

            <CardContent className="flex flex-1 flex-col p-0">
              {/* Messages */}
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${message.sender_id === currentUser?.id ? "flex-row-reverse" : ""}`}
                    >
                      <div
                        className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${
                          message.sender_id === currentUser?.id ? "bg-primary" : "bg-muted"
                        }`}
                      >
                        <User className="h-5 w-5" />
                      </div>
                      <div className={`flex-1 ${message.sender_id === currentUser?.id ? "text-right" : ""}`}>
                        <div className="mb-1 flex items-center gap-2">
                          <span className="text-sm font-semibold text-foreground">{message.sender_name}</span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(message.created_at).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <div
                          className={`inline-block rounded-lg px-4 py-2 ${
                            message.sender_id === currentUser?.id
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-foreground"
                          }`}
                        >
                          {message.content}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              {/* Input */}
              <div className="border-t p-4">
                {currentUser ? (
                  <div className="flex gap-2">
                    <Input
                      placeholder={activePrivateChat ? "Send a private message..." : `Message #${activeChannel}...`}
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault()
                          sendMessage()
                        }
                      }}
                      className="flex-1"
                    />
                    <Button onClick={sendMessage} disabled={!messageInput.trim()}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="text-center text-sm text-muted-foreground">Please sign in to send messages</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
