// src/components/Policies/PolicyList.jsx
import React from 'react';
import {
  Edit2,
  Archive,
  Clock,
  Tag,
  Trash2 as DeleteIcon,
  RotateCcw as UnarchiveIcon
} from 'lucide-react';

export default function PolicyList({
  policies,
  loading,
  onEdit,
  onArchive,
  onUnarchive,
  onDelete,
  onHistory
}) {
  if (loading) return <p>Loading policies…</p>;
  if (!policies.length) return <p>No policies found.</p>;

  return (
    <div className="bg-white shadow rounded overflow-hidden">
      <table className="min-w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-2 text-left">Title</th>
            <th className="px-4 py-2 text-left">Category</th>
            <th className="px-4 py-2 text-left">Version</th>
            <th className="px-4 py-2 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {policies.map(p => {
            // Normalize category into an array of strings
            let cats = [];
            if (Array.isArray(p.category)) {
              cats = p.category;
            } else if (typeof p.category === 'string') {
              try {
                const parsed = JSON.parse(p.category);
                cats = Array.isArray(parsed) ? parsed : [parsed];
              } catch {
                cats = p.category ? [p.category] : [];
              }
            }

            return (
              <tr key={p.id} className="border-t">
                <td className="px-4 py-2">{p.title}</td>
                <td className="px-4 py-2">
                  <div className="flex flex-wrap gap-2">
                    {cats.length ? cats.map(cat => (
                      <span
                        key={cat}
                        className="inline-flex items-center bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full text-xs font-medium"
                      >
                        <Tag size={12} className="mr-1" />
                        {cat}
                      </span>
                    )) : (
                      <span className="text-gray-400 italic">—</span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-2">{p.version}</td>
                <td className="px-4 py-2 text-right space-x-2">
                  {/* History */}
                  <button
                    onClick={() => onHistory(p.id)}
                    title="View History"
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <Clock size={16} />
                  </button>
                  {/* Edit */}
                  <button
                    onClick={() => onEdit(p)}
                    title="Edit"
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <Edit2 size={16} />
                  </button>
                  {/* Archive / Unarchive */}
                  {p.archived ? (
                    <button
                      onClick={() => onUnarchive(p.id)}
                      title="Unarchive"
                      className="p-1 hover:bg-gray-100 rounded text-green-600"
                    >
                      <UnarchiveIcon size={16} />
                    </button>
                  ) : (
                    <button
                      onClick={() => onArchive(p.id)}
                      title="Archive"
                      className="p-1 hover:bg-gray-100 rounded text-orange-600"
                    >
                      <Archive size={16} />
                    </button>
                  )}
                  {/* Delete */}
                  <button
                    onClick={() => onDelete(p.id)}
                    title="Delete"
                    className="p-1 hover:bg-gray-100 rounded text-red-600"
                  >
                    <DeleteIcon size={16} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
