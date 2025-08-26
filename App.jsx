import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Marketplace from './components/Marketplace';
import WorkflowCanvas from './components/WorkflowCanvas';
import ChatAssistant from './components/ChatAssistant';
import NodeConfigPanel from './components/NodeConfigPanel';
import { ReactFlowProvider } from 'reactflow'; // Import ReactFlowProvider

export default function App() {
  const [selectedNode, setSelectedNode] = useState(null);

  const handleNodeClick = (event, node) => {
    setSelectedNode(node);
  };

  const handleCloseConfig = () => {
    setSelectedNode(null);
  };

  const handleUpdateNode = (updatedNode) => {
    console.log("Node updated from config panel:", updatedNode);
    setSelectedNode(updatedNode);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-900 text-white font-inter">
      <header className="px-4 pt-4">
        <Navbar />
      </header>

      <div className="flex flex-1 p-4">
        <aside className="w-64 mr-4">
          <Marketplace />
        </aside>

        {/* Wrap the main workflow area with ReactFlowProvider */}
        <main className="flex-1">
          <ReactFlowProvider> {/* <--- ADD THIS WRAPPER */}
            <WorkflowCanvas
              onNodeClick={handleNodeClick}
              onUpdateNode={handleUpdateNode}
              selectedNode={selectedNode}
            />
          </ReactFlowProvider> {/* <--- CLOSE THE WRAPPER */}
        </main>

        {selectedNode && (
          <aside className="w-80 ml-4 bg-gray-800 p-4 rounded-xl shadow-lg flex-shrink-0">
            <NodeConfigPanel
              node={selectedNode}
              onClose={handleCloseConfig}
              onUpdateNode={handleUpdateNode}
            />
          </aside>
        )}
      </div>

      <div className="fixed bottom-6 right-6 z-50">
        <ChatAssistant />
      </div>
    </div>
  );
}
