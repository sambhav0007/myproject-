import React, { useState, useEffect } from 'react';

export default function NodeConfigPanel({ node, onClose, onUpdateNode }) {
  // If no node is selected, don't render the panel
  if (!node) {
    return null;
  }

  // State to manage the form inputs for the current node's data
  // Initialize with the node's current data
  const [formData, setFormData] = useState(node.data);

  // Effect to update formData when the 'node' prop changes (i.e., a new node is selected)
  useEffect(() => {
    setFormData(node.data);
  }, [node]);

  // Handle changes in form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Handle saving changes
  const handleSave = () => {
    // Call the parent's onUpdateNode with the updated node object
    onUpdateNode({
      ...node,
      data: formData, // Update the data property of the node
    });
    // Optionally close the panel after saving
    // onClose();
  };

  return (
    <div className="p-4 h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold">Configure: {node.data.label}</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl leading-none">&times;</button>
      </div>

      <div className="flex-grow overflow-y-auto pr-2"> {/* Scrollable content area */}
        <p className="text-sm text-gray-400 mb-4">Node ID: {node.id}</p>

        {/* Dynamic form fields based on node type */}
        {node.data.label === 'Google Sheets' && (
          <div className="mb-4">
            <label htmlFor="spreadsheetId" className="block text-sm font-medium text-gray-300">Spreadsheet ID:</label>
            <input
              type="text"
              id="spreadsheetId"
              name="spreadsheetId"
              value={formData.spreadsheetId || ''}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md bg-gray-700 border-gray-600 text-white shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
              placeholder="Enter Spreadsheet ID"
            />
          </div>
        )}

        {node.data.label === 'Telegram' && (
          <div className="mb-4">
            <label htmlFor="botToken" className="block text-sm font-medium text-gray-300">Bot Token:</label>
            <input
              type="text"
              id="botToken"
              name="botToken"
              value={formData.botToken || ''}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md bg-gray-700 border-gray-600 text-white shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
              placeholder="Enter Telegram Bot Token"
            />
            <label htmlFor="chatId" className="block text-sm font-medium text-gray-300 mt-2">Chat ID:</label>
            <input
              type="text"
              id="chatId"
              name="chatId"
              value={formData.chatId || ''}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md bg-gray-700 border-gray-600 text-white shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
              placeholder="Enter Chat ID"
            />
          </div>
        )}

        {/* Generic label input for all nodes */}
        <div className="mb-4">
          <label htmlFor="nodeLabel" className="block text-sm font-medium text-gray-300">Display Label:</label>
          <input
            type="text"
            id="nodeLabel"
            name="label" // Ensure name matches the data property
            value={formData.label || ''}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md bg-gray-700 border-gray-600 text-white shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
            placeholder="Enter Node Label"
          />
        </div>

        {/* Add more conditional rendering for other app types (Airtable, Instagram, etc.) */}

        {/* Add a generic text area for notes/description */}
        <div className="mb-4">
          <label htmlFor="description" className="block text-sm font-medium text-gray-300">Description:</label>
          <textarea
            id="description"
            name="description"
            value={formData.description || ''}
            onChange={handleChange}
            rows="3"
            className="mt-1 block w-full rounded-md bg-gray-700 border-gray-600 text-white shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
            placeholder="Add notes or description for this node"
          ></textarea>
        </div>
      </div>

      {/* Save button at the bottom */}
      <div className="mt-auto pt-4 border-t border-gray-700">
        <button
          onClick={handleSave}
          className="w-full bg-purple-600 text-white px-4 py-2 rounded-xl hover:bg-purple-700 transition-colors duration-200"
        >
          Save Configuration
        </button>
      </div>
    </div>
  );
}
