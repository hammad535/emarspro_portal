// src/components/Sidebar/Sidebar.jsx
import React, { useState } from 'react';
import { NavLink }            from 'react-router-dom';
import {
  HomeIcon,
  BriefcaseIcon,
  ChevronDownIcon,
  SearchIcon,
  UsersIcon,
  BookOpenIcon,
  Calendar as CalendarIcon,
  Clock as ClockIcon,
  List as ListIcon,
  PlusCircle as PlusCircleIcon,
  TestTubeIcon
} from 'lucide-react';

const menuItems = [
  { label: 'Dashboard',          icon: <HomeIcon />,      href: '/dashboard' },
  {
    label: 'Job Application',
    icon: <BriefcaseIcon />,
    children: [
      { label: 'Job Posts Management', href: '/jobs/posts' },
      { label: 'ATS Page',              href: '/jobs/ats'   },
    ],
  },
  {
    label: 'Employee Directory',
    icon: <UsersIcon />,
    href: '/employee'
  },
  {
    label: 'Policies & SOPs',
    icon: <BookOpenIcon />,    
    children: [
      { label: 'All Policies',      href: '/policies'      },
      
    ]
  },
  {
    label: 'Events',
    icon: <CalendarIcon />,
    href: '/events' 
    
  },
  {
    label: 'Tests',
    icon: <TestTubeIcon />,
    children: [
      { label: 'Test Library', href: '/tests/library' },
      { label: 'Create & Manage', href: '/tests/create' },
      { label: 'Results Handling', href: '/tests/results' },
    ],
  },
  
];

export default function Sidebar() {
  const [openIndex, setOpenIndex] = useState(null);

  const baseLinkClasses =
    'w-full flex items-center justify-between py-3 px-3 rounded-lg transition';
  const activeClasses = 'bg-[#E6FBF7] text-[#14B37D]';
  const defaultClasses = 'text-[#282828] hover:bg-[#F0FDF7] hover:text-[#14B37D]';

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen">
      {/* Logo */}
      <div className="px-4 py-2 flex justify-center">
        <img src="/logo.png" alt="HRM Logo" className="w-30 h-20" />
      </div>

      {/* Search */}
      <div className="px-4 mb-6">
        <div className="relative">
          <SearchIcon
            size={20}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Menu Search..."
            className="w-full pl-10 pr-4 py-2 border border-[#14B37D] rounded-lg focus:ring-2 focus:ring-[#E6FBF7] focus:border-[#14B37D]"
          />
        </div>
      </div>

      {/* Menu */}
      <nav className="px-4 flex-1 overflow-y-auto space-y-2">
        {menuItems.map((item, idx) => {
          const isOpen = openIndex === idx;

          // Items with children (submenus)
          if (item.children) {
            return (
              <div key={idx}>
                {/* Toggle button */}
                <button
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className={`${baseLinkClasses} ${
                    isOpen ? activeClasses : defaultClasses
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    {React.cloneElement(item.icon, { size: 20 })}
                    <span className="font-medium text-lg">{item.label}</span>
                  </div>
                  <ChevronDownIcon
                    size={20}
                    className={`transform transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* Submenu */}
                {isOpen && (
                  <ul className="mt-2 ml-10 space-y-2">
                    {item.children.map((child, cidx) => (
                      <li key={cidx}>
                        <NavLink
                          to={child.href}
                          className={({ isActive }) =>
                            `flex items-center space-x-2 py-2 text-base rounded-lg ${
                              isActive
                                ? activeClasses
                                : 'text-[#282828] hover:text-[#14B37D]'
                            }`
                          }
                        >
                          <span className="block h-2 w-2 bg-[#14B37D] rounded-full mt-1" />
                          <span>{child.label}</span>
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          }

          // Top-level link (no children)
          return (
            <NavLink
              key={idx}
              to={item.href}
              className={({ isActive }) =>
                `${baseLinkClasses} ${
                  isActive ? activeClasses : defaultClasses
                }`
              }
            >
              <div className="flex items-center space-x-4">
                {React.cloneElement(item.icon, { size: 20 })}
                <span className="font-medium text-lg">{item.label}</span>
              </div>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
