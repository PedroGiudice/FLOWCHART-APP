import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  BackgroundVariant,
  ReactFlowProvider,
  MarkerType,
  NodeTypes,
  useOnSelectionChange,
} from '@xyflow/react';

import CustomNode from './components/CustomNode';
import FloatingToolbar from './components/FloatingToolbar';
import PromptGenerator from './components/PromptGenerator';
import TemplateLibrary from './components/TemplateLibrary';
import PropertiesPanel from './components/PropertiesPanel';
import SettingsPanel from './components/SettingsPanel';
import { ConfigProvider, useConfig } from './contexts/ConfigContext';
import { NodeType, AppNode } from './types';
import { Settings } from 'lucide-react';

const nodeTypes: NodeTypes = {
  [NodeType.START]: CustomNode,
  [NodeType.AGENT]: CustomNode,
  [NodeType.DECISION]: CustomNode,
  [NodeType.END]: CustomNode,
  [NodeType.TOOL]: CustomNode,
};

const initialNodes: AppNode[] = [
  {
    id: 'start-1',
    type: NodeType.START,
    position: { x: 250, y: 100 },
    data: { label: 'INIT_PROCESS', description: 'System Start' },
  },
  {
    id: 'agent-1',
    type: NodeType.AGENT,
    position: { x: 500, y: 100 },
    data: { label: 'AGENT_RESEARCH', description: 'Fetch parameters', agentType: 'Scraper' },
  }
];

const initialEdges: Edge[] = [
  { 
    id: 'e1-2', 
    source: 'start-1', 
    target: 'agent-1',
    style: { stroke: '#444', strokeWidth: 1 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#666' }
  }
];

function PipelineBuilder() {
  const { config } = useConfig();
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  
  // Selection state for React Flow (visual only)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  
  // Editing state for Properties Panel (triggered by Long Press)
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);

  // Settings Panel State
  const [showSettings, setShowSettings] = useState(false);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ 
        ...params, 
        style: { stroke: '#444', strokeWidth: 1 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#666' }
    }, eds)),
    [setEdges],
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow') as NodeType;
      if (!type) return;

      const position = {
        x: event.clientX - 100, // Approximate offset
        y: event.clientY - 40,
      };
      
      const newNode: AppNode = {
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: { label: `NEW_${type.toUpperCase()}`, description: 'Pending configuration...' },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [setNodes],
  );

  // Track selection changes for visual status bar only
  useOnSelectionChange({
    onChange: ({ nodes: selectedNodes }) => {
      setSelectedNodeId(selectedNodes.length === 1 ? selectedNodes[0].id : null);
    },
  });

  // Listen for custom long-press event from nodes
  useEffect(() => {
    const handleLongPress = (e: any) => {
      const { nodeId } = e.detail;
      setEditingNodeId(nodeId);
    };

    window.addEventListener('node-long-press', handleLongPress);
    return () => window.removeEventListener('node-long-press', handleLongPress);
  }, []);

  const handleNodeUpdate = (id: string, newData: any) => {
    setNodes((nds) => nds.map((node) => {
      if (node.id === id) {
        return { ...node, data: { ...node.data, ...newData } };
      }
      return node;
    }));
  };

  const editingNode = useMemo(() => 
    nodes.find((n) => n.id === editingNodeId), 
    [nodes, editingNodeId]
  );

  // Close panel when clicking empty space
  const onPaneClick = useCallback(() => {
    setEditingNodeId(null);
  }, []);

  return (
    <div className={`w-screen h-screen bg-[var(--bg-canvas)] flex flex-col ${config.font === 'mono' ? 'font-mode-mono' : 'font-mode-sans'} ${config.theme === 'light' ? 'light-theme' : ''}`}>
      {/* CLI Header / Status Bar */}
      <div className="h-8 bg-[var(--bg-canvas)] border-b border-[var(--border-color)] flex items-center justify-between px-4 z-50 text-[var(--text-primary)]">
        <div className="flex items-center gap-4 text-xs">
            <span className="font-bold text-[var(--ansi-green)]">AGENT_PIPELINE_RENDER</span>
            <span className="text-[var(--text-secondary)]">|</span>
            <span className="text-[var(--text-secondary)]">v2.4.0-stable</span>
        </div>
        <div className="text-[10px] text-[var(--text-secondary)] uppercase tracking-widest flex items-center gap-4">
            <span>{selectedNodeId ? `SEL: ${selectedNodeId}` : ''}</span>
            <span>{editingNodeId ? `EDIT: ${editingNodeId}` : 'READ_ONLY'}</span>
            
            <button 
              onClick={() => setShowSettings(true)}
              className="ml-4 hover:text-[var(--ansi-cyan)] transition-colors flex items-center gap-2"
            >
               [ CONFIG ]
            </button>
        </div>
      </div>

      <div className="flex-1 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onDragOver={onDragOver}
          onDrop={onDrop}
          nodeTypes={nodeTypes}
          onPaneClick={onPaneClick}
          fitView
          className="bg-[var(--bg-canvas)]"
        >
          <Background 
            variant={BackgroundVariant.Dots} 
            gap={24} 
            size={1} 
            color="var(--text-secondary)"
            className="opacity-20" 
          />
          <Controls className="!bg-[var(--bg-canvas)] !border-[var(--border-color)] !rounded-none fill-[var(--text-primary)]" />
        </ReactFlow>

        <FloatingToolbar />
        
        <TemplateLibrary onSelect={(newNodes, newEdges) => {
            setNodes(newNodes);
            setEdges(newEdges);
        }} />

        {editingNode && (
          <PropertiesPanel 
            node={editingNode} 
            onChange={handleNodeUpdate} 
            onClose={() => setEditingNodeId(null)}
          />
        )}
        
        {showSettings && (
          <SettingsPanel onClose={() => setShowSettings(false)} />
        )}

        <PromptGenerator setNodes={setNodes} setEdges={setEdges} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <ConfigProvider>
        <PipelineBuilder />
      </ConfigProvider>
    </ReactFlowProvider>
  );
}