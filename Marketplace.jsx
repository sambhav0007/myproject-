import React from 'react';

export default function Marketplace() {
  // Define the available app blocks/node types with unique identifiers and default data
  const appBlocks = [
    {
      id: 'googleSheets',
      label: 'Google Sheets',
      type: 'default', // Using 'default' React Flow node type for now
      initialData: {
        label: 'Google Sheets',
        action: 'readRows', // Default action
        spreadsheetId: '',
        sheetName: 'Sheet1',
        range: 'A1:Z100', // Default range
        triggerType: 'manual', // Can be 'manual', 'webhook'
        webhookUrl: '', // Placeholder for generated webhook URL
      }
    },
    {
      id: 'telegram',
      label: 'Telegram',
      type: 'default',
      initialData: {
        label: 'Telegram',
        botToken: '',
        chatId: '',
        messageTemplate: 'Hello from your workflow! Data: {{data}}', // Placeholder for dynamic data
      }
    },
    {
      id: 'whatsappBusiness',
      label: 'WhatsApp Business',
      type: 'default',
      initialData: {
        label: 'WhatsApp Business',
        phoneNumberId: '', // Your WhatsApp Business API Phone Number ID
        accessToken: '',   // Your WhatsApp Business API Access Token
        messageTemplate: 'Hello from your workflow! Data: {{data}}', // Placeholder for dynamic data
      }
    },
    // Add more app blocks here as you expand your integrations
    { id: 'webhookTrigger', label: 'Webhook Trigger', type: 'input', initialData: { label: 'Webhook Trigger', path: '/webhook-trigger' } },
    { id: 'emailAction', label: 'Email Sender', type: 'default', initialData: { label: 'Email Sender', to: '', subject: '', body: 'Email from workflow! Data: {{data}}' } },
  ];

  // Function to handle the start of a drag operation
  const onDragStart = (event, blockId, label, initialData) => {
    // Set data for the drag event. This data will be retrieved on 'drop' in WorkflowCanvas.
    event.dataTransfer.setData('application/reactflow/nodeType', blockId); // Use blockId as nodeType
    event.dataTransfer.setData('application/reactflow/label', label);
    event.dataTransfer.setData('application/reactflow/initialData', JSON.stringify(initialData)); // Pass initial data as JSON string
    event.dataTransfer.effectAllowed = 'move'; // Visual feedback for the drag operation
  };

  return (
    <div className="bg-gray-800 p-4 rounded-xl shadow-lg">
      <h2 className="text-xl font-bold mb-4">💡 Marketplace</h2>
      <nav>
        <ul>
          {appBlocks.map((block) => (
            <li
              key={block.id}
              className="mb-2"
              draggable // Make the list item draggable
              onDragStart={(event) => onDragStart(event, block.id, block.label, block.initialData)} // Attach drag start handler
            >
              <a
                href="#"
                className="block p-2 rounded-lg hover:bg-gray-700 transition-colors duration-200"
                onClick={(e) => e.preventDefault()} // Prevent default link behavior
              >
                {block.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
