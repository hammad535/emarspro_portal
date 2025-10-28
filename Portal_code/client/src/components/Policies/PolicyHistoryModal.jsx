import React from 'react';
import { X as Close, Clock } from 'lucide-react';

export default function PolicyHistoryModal({ policyId, items, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-xl mt-12 shadow-lg max-h-[90vh] flex flex-col">
        
        {/* Sticky Header */}
        <div className="flex items-center justify-between p-4 border-b sticky top-0 bg-white z-10">
          <h2 className="text-xl font-semibold">Version History</h2>
          <button onClick={onClose}>
            <Close size={20} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 space-y-4 overflow-auto">
          {items.length === 0 && <p>No history found.</p>}
          {items.map(v => (
            <div key={v.version} className="border rounded p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-gray-600">
                  <Clock size={16}/> <span>v{v.version}</span>
                </div>
                <span className="text-sm text-gray-500">
                  {new Date(v.updated_at).toLocaleString()}
                </span>
              </div>
              <div
                className="prose max-w-full"
                dangerouslySetInnerHTML={{ __html: v.content }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
