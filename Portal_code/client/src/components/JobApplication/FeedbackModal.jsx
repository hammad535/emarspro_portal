// src/components/JobApplication/FeedbackModal.jsx
import React, { useState, useEffect } from 'react';
import { X as CloseIcon } from 'lucide-react';

export default function FeedbackModal({ applicant, onClose, onSave }) {
  const [hrComment, setHr]      = useState('');
  const [intComment, setInt]    = useState('');
  const [decision, setDecision] = useState('On-Hold');
  const [rejReason, setRej]     = useState('');
  const [offer, setOffer]       = useState('');

  useEffect(() => {
    // prefill if applicant already has feedback
    setHr(applicant.hr_comments||'');
    setInt(applicant.interviewer_comments||'');
    setDecision(applicant.final_decision||'On-Hold');
    setRej(applicant.rejection_reason||'');
    setOffer(applicant.offer_details||'');
  }, [applicant]);

  const handleSubmit = e => {
    e.preventDefault();
    onSave({
      hr_comments: hrComment,
      interviewer_comments: intComment,
      final_decision: decision,
      rejection_reason: rejReason,
      offer_details: offer
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-xl mt-20 shadow-lg p-6 space-y-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Feedback for {applicant.name}</h2>
          <button onClick={onClose}><CloseIcon size={20}/></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1">HR Comments</label>
            <textarea
              className="w-full border rounded p-2"
              rows={3}
              value={hrComment}
              onChange={e => setHr(e.target.value)}
            />
          </div>
          <div>
            <label className="block mb-1">Interviewer Comments</label>
            <textarea
              className="w-full border rounded p-2"
              rows={3}
              value={intComment}
              onChange={e => setInt(e.target.value)}
            />
          </div>
          <div>
            <label className="block mb-1">Final Decision</label>
            <select
              className="w-full border rounded p-2"
              value={decision}
              onChange={e => setDecision(e.target.value)}
            >
              {['Shortlisted','Interview Scheduled','On-Hold','Rejected','Accepted'].map(o=>(
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>
          {decision==='Rejected' && (
            <div>
              <label className="block mb-1">Reason for Rejection</label>
              <textarea
                className="w-full border rounded p-2"
                rows={2}
                value={rejReason}
                onChange={e=>setRej(e.target.value)}
              />
            </div>
          )}
          {decision==='Accepted' && (
            <div>
              <label className="block mb-1">Offer Details</label>
              <textarea
                className="w-full border rounded p-2"
                rows={2}
                value={offer}
                onChange={e=>setOffer(e.target.value)}
              />
            </div>
          )}
          <div className="flex justify-end space-x-4 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
            >
              Save Decision
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
