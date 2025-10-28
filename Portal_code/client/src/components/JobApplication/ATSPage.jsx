// src/components/JobApplication/ATSPage.jsx
import React, { useState, useEffect } from 'react';
import CVParser           from './CVParser';
import ATSKanban          from './ATSKanban';
import InterviewScheduler from './InterviewScheduler';
import FeedbackModal      from './FeedbackModal';
import ApplicantTable     from './ApplicantTable';

import {
  uploadCV,
  fetchApplicants,
  updateApplicantStatus,
  deleteApplicant,
  scheduleInterview,
  submitFeedback,
} from '../../services/atsService';

import { getJobPosts } from '../../services/jobService';

export default function ATSPage() {
  const [jobs, setJobs]                         = useState([]);
  const [selectedJob, setSelectedJob]           = useState('');
  const [applicants, setApplicants]             = useState([]);
  const [loading, setLoading]                   = useState(false);
  const [feedbackApplicant, setFeedbackApplicant] = useState(null);

  useEffect(() => {
    getJobPosts().then(setJobs).catch(console.error);
  }, []);

  const reloadApplicants = async () => {
    if (!selectedJob) return;
    setLoading(true);
    const fresh = await fetchApplicants(selectedJob);
    setApplicants(fresh);
    setLoading(false);
  };

  useEffect(() => {
    reloadApplicants();
  }, [selectedJob]);

  const handleUpload = async (file, keywords) => {
    const result = await uploadCV(file, selectedJob, keywords);
    // **always** refresh so the new applicant (pending or rejected) shows up
    await reloadApplicants();
    return result;
  };

  const handleStatusChange = async (applicantId, newStatus) => {
    await updateApplicantStatus(applicantId, newStatus);
    await reloadApplicants();
  };

  const handleSchedule = async (applicantId, interview_time, meeting_link) => {
    await scheduleInterview(applicantId, interview_time, meeting_link);
    await reloadApplicants();
  };

  const handleFeedback = async (applicantId, data) => {
    await submitFeedback(applicantId, data);
    setFeedbackApplicant(null);
    await reloadApplicants();
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Applicant Tracking System</h1>

      {/* Job selector */}
      <div className="bg-white rounded-xl shadow p-6">
        <label className="block mb-2 font-medium">Select Job Posting</label>
        <select
          className="w-full border rounded-lg px-3 py-2"
          value={selectedJob}
          onChange={e => setSelectedJob(e.target.value)}
        >
          <option value="">-- choose a job --</option>
          {jobs.map(job => (
            <option key={job.id} value={job.id}>{job.title}</option>
          ))}
        </select>
      </div>

      {/* Upload parser */}
      <CVParser onUpload={handleUpload} />

      {/* Kanban */}
      <ATSKanban
        applicants={applicants}
        loading={loading}
        onStatusChange={handleStatusChange}
        onSelectApplicant={() => {}}
      />

      {/* Scheduler */}
      <InterviewScheduler
        applicants={applicants}
        onSchedule={handleSchedule}
      />

      {/* Feedback */}
      {feedbackApplicant && (
        <FeedbackModal
          applicant={feedbackApplicant}
          onClose={() => setFeedbackApplicant(null)}
          onSave={data => handleFeedback(feedbackApplicant.id, data)}
        />
      )}

      {/* Table view */}
      <ApplicantTable
        applicants={applicants}
        loading={loading}
        onRefresh={reloadApplicants}
      />
    </div>
  );
}
