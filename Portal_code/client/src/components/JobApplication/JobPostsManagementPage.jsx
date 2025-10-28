// src/components/JobApplication/JobPostsManagementPage.jsx
import React, { useState, useEffect } from 'react';
import DataTable from 'react-data-table-component';
import JobPostFormModal from './JobPostFormModal';
import { Plus as PlusIcon } from 'lucide-react';
import {
  getJobPosts,
  createJobPost,
  updateJobPost,
  deleteJobPost
} from '../../services/jobService';

export default function JobPostsManagementPage() {
  const [posts, setPosts]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editPost, setEditPost] = useState(null);

  useEffect(() => {
    loadPosts();
  }, []);

  async function loadPosts() {
    setLoading(true);
    try {
      const data = await getJobPosts();
      setPosts(data);
    } catch (err) {
      console.error('Failed to fetch posts:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(newData) {
    try {
      if (editPost) {
        const updated = await updateJobPost(editPost.id, newData);
        setPosts(ps => ps.map(p => (p.id === updated.id ? updated : p)));
      } else {
        const created = await createJobPost(newData);
        setPosts(ps => [created, ...ps]);
      }
    } catch (err) {
      console.error('Save failed:', err);
    } finally {
      setShowModal(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this post?')) return;
    try {
      await deleteJobPost(id);
      setPosts(ps => ps.filter(p => p.id !== id));
    } catch (err) {
      console.error('Delete failed:', err);
    }
  }

  const columns = [
    { name: 'SL', selector: (_r, i) => i + 1, width: '60px' },
    { name: 'Title',       selector: r => r.title, sortable: true },
    { name: 'Location',    selector: r => r.location },
    { name: 'Skills',      selector: r => r.skills },
    { name: 'Salary',      selector: r => r.salary },
    {
      name: 'Status',
      cell: r => (
        <span className={`px-2 py-1 rounded-full text-sm ${
          r.status === 'Published'
            ? 'bg-green-100 text-green-800'
            : 'bg-gray-100  text-gray-800'
        }`}>
          {r.status}
        </span>
      ),
      sortable: true,
    },
    {
      name: 'Action',
      cell: r => (
        <div className="space-x-4">
          <button className="text-blue-600 hover:underline"
            onClick={() => { setEditPost(r); setShowModal(true); }}>
            Edit
          </button>
          <button className="text-red-600 hover:underline"
            onClick={() => handleDelete(r.id)}>
            Delete
          </button>
        </div>
      ),
      width: '150px',
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Job Posts Management</h1>
        <button
          className="inline-flex items-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
          onClick={() => { setEditPost(null); setShowModal(true); }}
        >
          <PlusIcon size={16} className="mr-2" />
          Add new post
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <DataTable
          columns={columns}
          data={posts}
          progressPending={loading}
          pagination
          highlightOnHover
          fixedHeader
        />
      </div>

      {showModal && (
        <JobPostFormModal
          initialData={editPost}
          onClose={() => setShowModal(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
