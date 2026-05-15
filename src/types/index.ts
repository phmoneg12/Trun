export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface Session {
  id: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SchoolConfig {
  id: string;
  name: string;
  domain: string;
  primaryColor: string;
  botName: string;
  botAvatar: string;
  welcomeMessage: string;
  systemPrompt: string;
  createdAt: Date;
  updatedAt: Date;
}

export type ContentSourceType = "text" | "file" | "url";

export interface KnowledgeBaseItem {
  id: string;
  schoolId: string;
  content: string;
  sourceType: ContentSourceType;
  sourceName: string;
  createdAt: Date;
}
