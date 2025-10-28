// src/components/EmployeeDirectoryPage.jsx
import React, { useState, useEffect, useMemo } from 'react';
import EmployeeList     from './EmployeeList';
import EmployeeProfile  from './EmployeeProfile';
import AddEditEmployeeModal from './AddEditEmployeeModal';
import {
  fetchEmployees,
  fetchEmployeeById,
  createEmployee
} from '../../services/employeeService';

export default function EmployeeDirectoryPage() {
  const [search, setSearch]           = useState('');
  const [deptFilter, setDeptFilter]   = useState('All');
  const [employees, setEmployees]     = useState([]);
  const [selectedId, setSelectedId]   = useState(null);
  const [profile, setProfile]         = useState(null);
  const [showAdd, setShowAdd]         = useState(false);

  useEffect(() => {
    fetchEmployees(search, deptFilter).then(setEmployees);
    setSelectedId(null);
  }, [search, deptFilter]);

  useEffect(() => {
    if (selectedId != null) {
      fetchEmployeeById(selectedId).then(setProfile);
    } else {
      setProfile(null);
    }
  }, [selectedId]);

  const departments = useMemo(() => {
    const depts = new Set(employees.map(e => e.department));
    return ['All', ...depts];
  }, [employees]);

  const handleAdd = async data => {
    await createEmployee(data);
    setShowAdd(false);
    const all = await fetchEmployees(search, deptFilter);
    setEmployees(all);
  };

  const reload = async () => {
  const all = await fetchEmployees(search, deptFilter);
  setEmployees(all);

  // Use a functional state updater to get the latest selectedId
  setSelectedId(prevId => {
    if (prevId && all.some(emp => emp.id === prevId)) {
      fetchEmployeeById(prevId).then(setProfile);
      return prevId;
    } else {
      setProfile(null);
      return null;
    }
  });
};


  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Employee Directory</h2>
        <button
          onClick={() => setShowAdd(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          + Add Employee
        </button>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left */}
        <div className="col-span-4 bg-white rounded-xl shadow p-6">
          <div className="space-y-4 mb-6">
            <input
              type="text"
              placeholder="Search by name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            />
            <select
              value={deptFilter}
              onChange={e => setDeptFilter(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            >
              {departments.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <EmployeeList
            employees={employees}
            onSelect={setSelectedId}
            selectedId={selectedId}
          />
        </div>

        {/* Right */}
        <div className="col-span-8 bg-white rounded-xl shadow p-6 overflow-auto">
          {profile ? (
            <EmployeeProfile
              employee={profile}
              onDeleted={() => {
                setSelectedId(null);
                setTimeout(reload, 0); // Wait for state to update
              }}
              onUpdated={reload}
            />
          ) : (
            <p className="text-gray-500">Select an employee to view details</p>
          )}
        </div>
      </div>

      {showAdd && (
        <AddEditEmployeeModal
          onClose={() => setShowAdd(false)}
          onSave={handleAdd}
        />
      )}
    </div>
  );
}

