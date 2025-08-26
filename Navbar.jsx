import React from 'react';

export default function Navbar() {
  return (
    <nav className="flex justify-between items-center p-4 bg-gray-800 rounded-b-lg shadow-md">
      {/* Left section: Logo/App Name */}
      <div className="flex items-center">
        <div className="w-4 h-4 bg-purple-500 rounded-full mr-2"></div>
        <span className="text-xl font-bold">NoCode.AI</span>
      </div>

      {/* Right section: Navigation links */}
      <ul className="flex space-x-6">
        <li><a href="#" className="text-gray-300 hover:text-white transition-colors duration-200">Docs</a></li>
        <li><a href="#" className="text-gray-300 hover:text-white transition-colors duration-200">Community</a></li>
        <li><a href="#" className="text-gray-300 hover:text-white transition-colors duration-200">Dashboard</a></li>
      </ul>
    </nav>
  );
}
