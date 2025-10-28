import React, { useState, useEffect } from 'react';
import PolicyList         from './PolicyList';
import PolicyEditorModal  from './PolicyEditorModal';
import PolicyHistoryModal from './PolicyHistoryModal';
import {
  fetchPolicies,
  fetchPolicy,         // ✅ Import added
  createPolicy,
  updatePolicy,
  archivePolicy,
  unarchivePolicy,
  deletePolicy,
  fetchPolicyHistory,
} from '../../services/policyService';
import { Plus } from 'lucide-react';

export default function PoliciesPage() {
  const [policies,     setPolicies]     = useState([]);
  const [loading,      setLoading]      = useState(false);
  const [editing,      setEditing]      = useState(null);
  const [viewHistory,  setViewHistory]  = useState(null);
  const [historyItems, setHistoryItems] = useState([]);

  const loadPolicies = async () => {
    setLoading(true);
    try {
      setPolicies(await fetchPolicies());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPolicies();
  }, []);

  const handleSave = async policy => {
    if (policy.id) await updatePolicy(policy.id, policy);
    else           await createPolicy(policy);
    setEditing(null);
    await loadPolicies();
  };

  const handleEdit = async policySummary => {
    try {
      const fullPolicy = await fetchPolicy(policySummary.id); // ✅ Fetch full content
      setEditing(fullPolicy);
    } catch (err) {
      console.error('Failed to fetch full policy:', err);
      alert('Could not load the full policy for editing.');
    }
  };

  const handleArchive = async id => {
    if (!window.confirm('Archive this policy?')) return;
    await archivePolicy(id);
    await loadPolicies();
  };

  const handleUnarchive = async id => {
    await unarchivePolicy(id);
    await loadPolicies();
  };

  const handleDelete = async id => {
    if (!window.confirm('Permanently delete this policy?')) return;
    await deletePolicy(id);
    await loadPolicies();
  };

  const handleHistory = async id => {
    setViewHistory(id);
    setHistoryItems(await fetchPolicyHistory(id));
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Policies &amp; SOPs</h1>
        <button
          onClick={() => setEditing({ title: '', category: '', content: '' })}
          className="inline-flex items-center bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          <Plus size={16} className="mr-2" /> Add Policy
        </button>
      </div>

      <PolicyList
        policies={policies}
        loading={loading}
        onEdit={handleEdit} // ✅ updated to fetch full content
        onArchive={handleArchive}
        onUnarchive={handleUnarchive}
        onDelete={handleDelete}
        onHistory={handleHistory}
      />

      {editing && (
        <PolicyEditorModal
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={handleSave}
        />
      )}

      {viewHistory && (
        <PolicyHistoryModal
          policyId={viewHistory}
          items={historyItems}
          onClose={() => setViewHistory(null)}
        />
      )}
    </div>
  );
}
