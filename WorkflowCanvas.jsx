import React, { useState, useCallback, useRef } from 'react'; // Import useRef for drag-and-drop
import ReactFlow, {
  Background,
  Controls,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  useReactFlow, // Hook for programmatic React Flow actions
} from 'reactflow';
import 'reactflow/dist/style.css';

// IMPORTANT: If you encounter "Could not resolve 'reactflow'" errors,
// it means the 'reactflow' package is not installed in your project.
// Please run the following command in your terminal within your project's frontend directory:
// npm install reactflow @react-three/drei @react-three/fiber
// or
// yarn add reactflow @react-three/drei @react-three/fiber

// Initial nodes for the workflow canvas (can be empty if you want a blank start)
const initialNodes = [
  { id: '1', position: { x: 100, y: 100 }, data: { label: 'Start' }, type: 'input' },
  { id: '2', position: { x: 400, y: 100 }, data: { label: 'Google Sheets' } }
];

// Initial edges (connections) between nodes
const initialEdges = [{ id: 'e1-2', source: '1', target: '2' }];

// Counter for unique node IDs
let id = 0;
const getId = () => `dndnode_${id++}`; // Generates unique IDs for new nodes

export default function WorkflowCanvas({ onNodeClick, onUpdateNode, selectedNode }) {
  // State to manage nodes and edges dynamically
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);

  // Ref for the React Flow wrapper to calculate drop position
  const reactFlowWrapper = useRef(null);
  // Hook to access React Flow instance for programmatic actions (e.g., screenToFlowPosition)
  const { screenToFlowPosition } = useReactFlow();

  // Callbacks for React Flow to update state when nodes/edges change
  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );
  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );
  // Callback for connecting two nodes
  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    []
  );

  // Handler for when a node is clicked
  const handleNodeClick = useCallback((event, node) => {
    // Pass the clicked node up to the parent (App.jsx) to open the config panel
    onNodeClick(event, node);
  }, [onNodeClick]);


  // --- Drag and Drop Handlers ---

  // Allows dropping elements onto the canvas
  const onDragOver = useCallback((event) => {
    event.preventDefault(); // Prevent default browser behavior
    event.dataTransfer.dropEffect = 'move'; // Visual feedback for move operation
  }, []);

  // Handles the actual drop of an item from the Marketplace
  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      // Retrieve data transferred during drag (from Marketplace.jsx)
      const type = event.dataTransfer.getData('application/reactflow');
      const label = event.dataTransfer.getData('application/reactflow/label');

      // Check if the dropped item is a valid React Flow node type
      if (typeof type === 'string' && type) {
        // Calculate the position of the dropped node relative to the canvas
        const position = screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        });

        // Create a new node object
        const newNode = {
          id: getId(), // Generate a unique ID
          type, // Node type (e.g., 'googleSheets', 'telegram')
          position,
          data: { label }, // Label from Marketplace
        };

        // Add the new node to the state
        setNodes((nds) => nds.concat(newNode));
      }
    },
    [screenToFlowPosition, setNodes] // Dependencies for useCallback
  );

  // Asynchronous function to handle the API generation process
  const handleGenerate = async () => {
    // Payload to be sent to the backend, representing the current workflow structure
    const payload = {
      nodes: nodes.map(node => ({ id: node.id, type: node.type, label: node.data.label, position: node.position, config: node.data })), // Include config (node.data)
      edges: edges.map(edge => ({ id: edge.id, source: edge.source, target: edge.target }))
    };

    try {
      // Make a POST request to the backend API generation endpoint
      const res = await fetch("http://localhost:5000/generate-api", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error(`Failed to generate API: ${res.statusText}`);
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "generated-api.zip";
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("API generation failed:", err);
      console.error("API generation failed. Please check the console for more details.");
    }
  };

  // Function to update a node's data (called from NodeConfigPanel via App.jsx)
  // This is the actual function that updates the nodes state in WorkflowCanvas
  const updateNodeData = useCallback((updatedNode) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === updatedNode.id ? { ...node, data: updatedNode.data } : node
      )
    );
    // Also update the selected node in parent (App.jsx) if it's still the same node
    // This is important for the NodeConfigPanel to re-render with the latest data
    onUpdateNode(updatedNode);
  }, [onUpdateNode]);


  return (
    // Main container div for the workflow builder section with glass effect
    // Ref added for drag-and-drop, and handlers for dragOver and drop
    <div
      className="flex-1 m-4 glass-panel"
      ref={reactFlowWrapper}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <h2 className="text-xl font-bold mb-2">⚡ Workflow Builder</h2>
      <div style={{ height: 500 }}>
        <div>
          <button
            onClick={handleGenerate}
            className="bg-blue-600 text-white px-4 py-2 rounded-xl mb-2 hover:bg-blue-700"
          >
            🚀 Generate API
          </button>
          {/* The "Add Node" button is now less critical as drag-and-drop is implemented,
              but kept for quick testing if needed. */}
          <button
            onClick={() => {
              const newNodeId = getId(); // Use the new ID generator
              setNodes((prevNodes) => [
                ...prevNodes,
                {
                  id: newNodeId,
                  position: { x: Math.random() * 250, y: Math.random() * 250 + 100 },
                  data: { label: `New Node ${newNodeId}` },
                },
              ]);
            }}
            className="ml-2 bg-green-600 text-white px-4 py-2 rounded-xl mb-2 hover:bg-green-700"
          >
            ➕ Add Node (Manual)
          </button>
        </div>
        {/* React Flow component to render the nodes and edges */}
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={handleNodeClick} // Attach the node click handler
          fitView // Automatically fit the view to nodes
          // Apply a class to selected nodes for visual feedback
          nodeClassName={(node) => (selectedNode && node.id === selectedNode.id ? 'selected-node' : '')}
        >
          <Background color="#aaa" gap={16} />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
}
