/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AppTab = 'home' | 'square' | 'record' | 'support';

export type EmotionType = 
  | 'happy' 
  | 'anger' 
  | 'fear' 
  | 'sad' 
  | 'disgust' 
  | 'surprise' 
  | 'calm' 
  | 'confused' 
  | 'tired' 
  | 'hopeful';

export interface EmotionMeta {
  key: EmotionType;
  label: string;
  icon: string; // symbol name
  bgColor: string; // tailwind bg color
  textColor: string; // tailwind text color
  dotColor: string; // tailwind bullet color
}

export interface Reply {
  id: string;
  text: string;
  createdAt: string; // ISO String
}

export interface Secret {
  id: string;
  text: string;
  emotion: EmotionType;
  createdAt: string; // ISO String
  hugCount: number;
  aiReply?: string; // empathetic automated AI counseling comfort response
  authorId?: string;
  replies?: Reply[]; // Real user replies
}

export interface JournalEntry {
  date: string; // YYYY-MM-DD format
  emotion: EmotionType;
  text: string;
  details?: string;
}

export interface Counselor {
  id: string;
  name: string;
  title: string;
  avatar: string;
  rating: number;
  tags: string[];
  quote: string;
  persona: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  createdAt: string;
}
