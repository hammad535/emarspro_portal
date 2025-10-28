// src/components/Layout/QuickTaskPanel.jsx
import React, { useState, useEffect } from 'react';
import {
  fetchRegistry,
  fetchQuickTasks,
  createQuickTask,
  reorderQuickTask,
  deleteQuickTask
} from '../../services/quickTaskService';
import { Settings, Plus, X, ArrowUp, ArrowDown } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function QuickTaskPanel() {
  const [registry, setRegistry] = useState([]);
  const [tasks,    setTasks]    = useState([]);
  const [open,     setOpen]     = useState(false);
  const [editing,  setEditing]  = useState(false);
  const [newKey,   setNewKey]   = useState('');

  // load registry & tasks
  const loadAll = async () => {
    setRegistry(await fetchRegistry());
    setTasks(await fetchQuickTasks());
  };
  useEffect(loadAll, []);

  // add new quick‑task
  const add = async () => {
    if (!newKey) return;
    await createQuickTask(newKey);
    setNewKey('');
    setEditing(false);
    setTasks(await fetchQuickTasks());
  };

  // reorder up/down
  const move = async (id, dir) => {
    const idx = tasks.findIndex(t => t.id === id);
    const swap = tasks[idx + dir];
    if (!swap) return;
    await reorderQuickTask(id,      swap.sort_order);
    await reorderQuickTask(swap.id, tasks[idx].sort_order);
    setTasks(await fetchQuickTasks());
  };

  return (
    <div className="fixed bottom-4 right-4">
      {/* Toggle panel */}
      <button
        onClick={()=>setOpen(o=>!o)}
        className="bg-blue-600 p-3 rounded-full text-white shadow-lg hover:bg-blue-700"
        title="Quick Tasks"
      >
        <Settings size={20}/>
      </button>

      {open && (
        <div className="mt-2 bg-white rounded-lg shadow-xl w-64 p-4">
          <div className="flex justify-between items-center mb-2">
            <h4 className="font-semibold">Quick Tasks</h4>
            {/* enter/exit edit mode */}
            <button onClick={()=>setEditing(e=>!e)}>
              {editing
                ? <X size={16} className="text-gray-600 hover:text-gray-800"/>
                : <Plus size={16} className="text-gray-600 hover:text-gray-800"/>
              }
            </button>
          </div>

          {/* existing tasks list */}
          <ul className="space-y-1 max-h-48 overflow-auto mb-3">
            {tasks.length === 0 && (
              <li className="text-gray-500 text-sm">No tasks added yet</li>
            )}
            {tasks.map((t,i) => (
              <li key={t.id} className="flex items-center justify-between">
                <Link to={t.path} className="flex-1 text-blue-600 hover:underline">
                  {React.createElement(require('lucide-react')[t.icon], {
                    size:16,
                    className:'inline mr-1 text-gray-700'
                  })}
                  {t.title}
                </Link>
                {editing && (
                  <div className="flex items-center space-x-1">
                    <button onClick={()=>move(t.id,-1)} disabled={i===0}>
                      <ArrowUp size={14}/>
                    </button>
                    <button onClick={()=>move(t.id,+1)} disabled={i===tasks.length-1}>
                      <ArrowDown size={14}/>
                    </button>
                    <button onClick={()=>deleteQuickTask(t.id).then(loadAll)}>
                      <X size={14} className="text-red-500"/>
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>

          {/* add‑new form */}
          {editing && (
            <div className="mt-2 space-y-2 border-t pt-2">
              <select
                value={newKey}
                onChange={e=>setNewKey(e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
              >
                <option value="">Select a task to add…</option>
                {registry.map(r => (
                  <option key={r.key} value={r.key}>{r.title}</option>
                ))}
              </select>

              <div className="flex space-x-2">
                <button
                  onClick={add}
                  disabled={!newKey}
                  className="flex-1 inline-flex items-center justify-center bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700 text-sm disabled:opacity-50"
                >
                  <Plus size={14} className="mr-1"/> Add
                </button>
                <button
                  onClick={()=>{ setEditing(false); setNewKey(''); }}
                  className="flex-1 inline-flex items-center justify-center bg-gray-200 text-gray-700 px-2 py-1 rounded hover:bg-gray-300 text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
