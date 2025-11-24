import React from 'react';
import { Node, Edge } from '@xyflow/react';

export enum NodeType {
  START = 'start',
  AGENT = 'agent',
  DECISION = 'decision',
  END = 'end',
  TOOL = 'tool'
}

export interface AppNodeData {
  label: string;
  description?: string;
  agentType?: string; // e.g., 'researcher', 'writer'
  color?: string;
}

export type AppNode = Node<AppNodeData>;

export interface GenerationResponse {
  nodes: {
    id: string;
    type: string;
    label: string;
    description?: string;
  }[];
  edges: {
    id: string;
    source: string;
    target: string;
    label?: string;
  }[];
}

export interface PipelineContextState {
  apiKey: string | null;
  setApiKey: (key: string) => void;
}

// Configuration Types
export type AppTheme = 'dark' | 'light';
export type AppFont = 'mono' | 'sans';
export type AppVerbosity = 'tech' | 'simple';

export interface AppConfig {
  theme: AppTheme;
  font: AppFont;
  verbosity: AppVerbosity;
}

export interface ConfigContextType {
  config: AppConfig;
  setConfig: React.Dispatch<React.SetStateAction<AppConfig>>;
}