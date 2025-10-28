// src/components/Layout/Layout.jsx
import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../Sidebar/Sidebar';
import Navbar  from '../Navbar/Navbar';
import QuickTaskPanel from './QuickTaskPanel';
export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen overflow-hidden">
      {sidebarOpen && <Sidebar />}

      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar onToggleSidebar={() => setSidebarOpen(o => !o)} />

        <main className="flex-1 bg-gray-50 overflow-auto p-6">
          <Outlet />  {/* <-- render the child route here */}
        </main>
        <QuickTaskPanel />
      </div>
    </div>
  );
}
