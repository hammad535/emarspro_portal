// src/components/Tests/TestCreation.jsx
import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Link2 } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  createTest,
  updateTest,
  getQuickLink,
  fetchTest
} from '../../services/testService';

export default function TestCreation() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const initial   = location.state?.test || null;
  const isEdit    = Boolean(initial?.id);

  const [category, setCategory]   = useState(initial?.category || '');
  const [title, setTitle]         = useState(initial?.title    || '');
  const [questions, setQuestions] = useState(initial?.questions || []);
  const [savedTest, setSavedTest] = useState(initial || null);

  // When editing, load the full test (with questions and options)
  useEffect(() => {
    if (isEdit) {
      fetchTest(initial.id)
        .then(data => {
          setCategory(data.category);
          setTitle(data.title);
          setQuestions(data.questions);
          setSavedTest(data);
        })
        .catch(err => {
          console.error('Failed to load test for edit', err);
          alert('Could not load test details');
          navigate('/tests/library');
        });
    }
  }, [initial, isEdit, navigate]);

  const addQuestion = type => {
    setQuestions(qs => [
      ...qs,
      {
        id: Date.now(),
        type,
        text: '',
        options: type === 'mcq' ? ['', '', '', ''] : [],
        correctAnswer: null
      }
    ]);
  };

  const updateQuestion = (id, field, value) => {
    setQuestions(qs =>
      qs.map(q => q.id === id ? { ...q, [field]: value } : q)
    );
  };

  const updateOption = (qId, idx, value) => {
    setQuestions(qs =>
      qs.map(q =>
        q.id === qId
          ? { ...q, options: q.options.map((o,i) => i === idx ? value : o) }
          : q
      )
    );
  };

  const setCorrectAnswer = (qId, idx) => {
    setQuestions(qs =>
      qs.map(q => q.id === qId ? { ...q, correctAnswer: idx } : q)
    );
  };

  const removeQuestion = id => {
    setQuestions(qs => qs.filter(q => q.id !== id));
  };

  const validate = () => {
    if (!category) {
      alert('Please select a category.');
      return false;
    }
    if (!title.trim()) {
      alert('Please enter the test/promotion title.');
      return false;
    }
    if (questions.length === 0) {
      alert('Add at least one question.');
      return false;
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.text.trim()) {
        alert(`Question ${i + 1} text cannot be empty.`);
        return false;
      }
      if (q.type === 'mcq') {
        for (let j = 0; j < q.options.length; j++) {
          if (!q.options[j].trim()) {
            alert(`Option ${j + 1} for question ${i + 1} cannot be empty.`);
            return false;
          }
        }
        if (q.correctAnswer === null) {
          alert(`Select a correct answer for question ${i + 1}.`);
          return false;
        }
      }
    }

    return true;
  };

  const saveTest = async () => {
    if (!validate()) return;

    const payload = { category, title, questions };
    try {
      let saved;
      if (isEdit) {
        saved = await updateTest(initial.id, payload);
        alert('Test updated successfully.');
      } else {
        saved = await createTest(payload);
        alert('Test created successfully.');
      }
      setSavedTest(saved);
      navigate('/tests/library');
    } catch (err) {
      console.error(err);
      alert('Failed to save test.');
    }
  };

  const handleQuickLink = async () => {
    if (!savedTest?.id) {
      alert('Save the test before generating a link.');
      return;
    }
    try {
      const { link } = await getQuickLink(savedTest.id);
      prompt('Copy this quick-link:', link);
    } catch {
      alert('Failed to generate quick link');
    }
  };

  return (
    <div className="p-6">
      <div className="bg-white shadow rounded overflow-hidden">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-2xl font-semibold">
            {isEdit ? 'Edit Test' : 'Create a Test'}
          </h2>
          {isEdit && savedTest?.id && (
            <button
              onClick={handleQuickLink}
              className="inline-flex items-center bg-indigo-600 text-white px-3 py-1.5 rounded hover:bg-indigo-700"
            >
              <Link2 size={16} className="mr-1" />
              Quick Link
            </button>
          )}
        </div>
        <div className="p-4 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 font-medium">Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full border rounded px-3 py-2"
              >
                <option value="">Select category</option>
                <option value="job">Job Application</option>
                <option value="promotion">Employee Promotion</option>
              </select>
            </div>
            {category && (
              <div>
                <label className="block mb-1 font-medium">
                  {category === 'job' ? 'Test Title' : 'Promotion Title'}
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => addQuestion('mcq')}
                className="inline-flex items-center bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700"
                disabled={!title}
              >
                <Plus size={16} className="mr-1" />
                Add MCQ
              </button>
              <button
                type="button"
                onClick={() => addQuestion('short')}
                className="inline-flex items-center bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700"
                disabled={!title}
              >
                <Plus size={16} className="mr-1" />
                Add Short Answer
              </button>
            </div>

            {questions.map(q => (
              <div key={q.id} className="border rounded p-4 space-y-4 relative">
                <button
                  onClick={() => removeQuestion(q.id)}
                  className="absolute top-2 right-2 p-1 hover:bg-gray-100 rounded text-red-600"
                  title="Remove question"
                >
                  <Trash2 size={16} />
                </button>

                <div>
                  <label className="block mb-1 font-medium">Question Text</label>
                  <input
                    type="text"
                    value={q.text}
                    onChange={e => updateQuestion(q.id, 'text', e.target.value)}
                    className="w-full border rounded px-3 py-2"
                  />
                </div>

                {q.type === 'mcq' && (
                  <div className="space-y-2">
                    {q.options.map((opt, i) => (
                      <div key={i} className="flex items-center space-x-2">
                        <input
                          type="radio"
                          name={`correct-${q.id}`}
                          checked={q.correctAnswer === i}
                          onChange={() => setCorrectAnswer(q.id, i)}
                          className="h-4 w-4"
                        />
                        <input
                          type="text"
                          placeholder={`Option ${i + 1}`}
                          value={opt}
                          onChange={e => updateOption(q.id, i, e.target.value)}
                          className="flex-1 border rounded px-3 py-2"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              onClick={saveTest}
              className="inline-flex items-center bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              {isEdit ? 'Update Test' : 'Save Test'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
