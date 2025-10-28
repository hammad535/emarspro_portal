// src/components/Tests/TestLaunch.jsx
import React, { useState, useEffect } from 'react';
import { useParams }    from 'react-router-dom';
import {
  fetchLaunch,
  validateLaunch,
  submitLaunchInfo,
  submitAnswers,
} from '../../services/testService';

export default function TestLaunch() {
  const { token } = useParams();
  const [test, setTest]   = useState(null);
  const [step, setStep]   = useState('identify');
  const [info, setInfo]   = useState({ name: '', email: '', jobPost: '' });
  const [answers, setAnswers] = useState({});

  // 1) Load test meta
  useEffect(() => {
    fetchLaunch(token)
      .then(setTest)
      .catch(() => alert('Invalid or expired link'));
  }, [token]);

  if (!test) {
    return <p className="p-6">Loading…</p>;
  }

  // 2) Validation before taking
  const handleStart = async () => {
    try {
      const params = { email: info.email };
      if (test.category === 'job') {
        params.jobPost = info.jobPost;
      }
      await validateLaunch(token, params);
    } catch (err) {
      alert(err.response?.data?.error || 'Validation failed');
      return;
    }

    // then record the session
    await submitLaunchInfo(token, {
      full_name: info.name,
      email:     info.email,
      job_post:  test.category === 'job' ? info.jobPost : null
    });

    setStep('attempt');
  };

  // 3) Answer handler
  const handleAnswer = (qId, val) => {
    setAnswers(a => ({ ...a, [qId]: val }));
  };

  // 4) Submit answers
  const handleSubmit = async () => {
    await submitAnswers(token, answers);
    setStep('done');
  };

  // — IDENTIFY SCREEN —
  if (step === 'identify') {
    const invalid =
      !info.name ||
      !info.email ||
      (test.category === 'job' && !info.jobPost);

    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded shadow">
        <h2 className="text-xl mb-4">
          {test.category === 'promotion'
            ? 'Employee Promotion Test'
            : 'Job Application Test'}
        </h2>
        <div className="space-y-4">
          <input
            placeholder="Full Name"
            value={info.name}
            onChange={e => setInfo({ ...info, name: e.target.value })}
            className="w-full border rounded px-3 py-2"
          />
          <input
            placeholder="Email"
            type="email"
            value={info.email}
            onChange={e => setInfo({ ...info, email: e.target.value })}
            className="w-full border rounded px-3 py-2"
          />
          {test.category === 'job' && (
            <input
              placeholder="Job Post Applied"
              value={info.jobPost}
              onChange={e => setInfo({ ...info, jobPost: e.target.value })}
              className="w-full border rounded px-3 py-2"
            />
          )}
          <button
            onClick={handleStart}
            disabled={invalid}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            Start Test
          </button>
        </div>
      </div>
    );
  }

  // — ATTEMPT SCREEN —
  if (step === 'attempt') {
    return (
      <div className="max-w-2xl mx-auto p-6 bg-white rounded shadow">
        <h2 className="text-xl mb-4">{test.title}</h2>
        <div className="space-y-6">
          {test.questions.map((q, i) => (
            <div key={q.id}>
              <p className="font-medium">{i + 1}. {q.text}</p>
              {q.type === 'mcq' ? (
                q.options.map((opt, idx) => (
                  <label key={idx} className="flex items-center mt-1">
                    <input
                      type="radio"
                      name={`q${q.id}`}
                      checked={answers[q.id] === idx}
                      onChange={() => handleAnswer(q.id, idx)}
                      className="mr-2"
                    />
                    {opt}
                  </label>
                ))
              ) : (
                <textarea
                  rows={3}
                  value={answers[q.id] || ''}
                  onChange={e => handleAnswer(q.id, e.target.value)}
                  className="w-full border rounded px-3 py-2 mt-1"
                />
              )}
            </div>
          ))}
          <button
            onClick={handleSubmit}
            disabled={test.questions.some(q => answers[q.id] === undefined)}
            className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 disabled:opacity-50"
          >
            Submit Test
          </button>
        </div>
      </div>
    );
  }

  // — THANK YOU —
  return (
    <div className="p-6 text-center">
      <h2 className="text-xl">Thank you!</h2>
      <p>Your test has been submitted.</p>
    </div>
  );
}

