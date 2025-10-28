// src/components/EmployeeList.jsx
import React from 'react';

export default function EmployeeList({ employees, onSelect, selectedId }) {
  return (
    <div className="space-y-2 max-h-[600px] overflow-y-auto">
      {employees.map(emp => (
        <button
          key={emp.id}
          onClick={() => onSelect(emp.id)}
          className={`w-full text-left px-4 py-3 rounded-lg transition ${
            emp.id === selectedId
              ? 'bg-green-50 text-green-700'
              : 'hover:bg-gray-100'
          }`}
        >
          <div className="font-medium">{emp.name}</div>
          <div className="text-sm text-gray-500">{emp.position}</div>
          <div className="text-xs text-gray-400">{emp.department}</div>
        </button>
      ))}
    </div>
  );
}
