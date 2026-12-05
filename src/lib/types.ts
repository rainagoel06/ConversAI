export type Role = "user" | "assistant";

export interface Attachment {
  id: string;
  type: "image" | "file";
  name: string;
  mimeType: string;
  data: string; // Base64 data string or text preview
  size?: number;
}

export interface Message {
  id: string;
  role: Role;
  content: string;
  attachments?: Attachment[];
  timestamp: number;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  favorite: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface AuthUser {
  name: string;
  email: string;
}

export interface StoredUser extends AuthUser {
  password: string;
}
