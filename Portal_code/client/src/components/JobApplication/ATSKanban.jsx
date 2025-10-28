// src/components/JobApplication/ATSKanban.jsx
import React from 'react';
import {
  DragDropContext,
  Droppable,
  Draggable
} from 'react-beautiful-dnd';
import { ATS_COLUMNS } from './constants';

export default function ATSKanban({
  applicants,
  loading,
  onStatusChange,
  onSelectApplicant
}) {
  // Build a map: columnId -> applicants in that column
  const buckets = ATS_COLUMNS.reduce((acc, col) => {
    acc[col.id] = applicants.filter(app => app.status === col.label);
    return acc;
  }, {});

  function onDragEnd(result) {
    const { source, destination, draggableId } = result;
    console.log('🛑 onDragEnd called');
    console.log('   source.droppableId =', source.droppableId);
    console.log('   destination.droppableId =', destination?.droppableId);
    console.log('   draggableId =', draggableId);

    // if dropped outside or in same col, do nothing
    if (!destination || source.droppableId === destination.droppableId) {
      console.log('   ➡️ no-op (outside or same column)');
      return;
    }

    // find the newStatus label by matching the destination ID
    const destCol = ATS_COLUMNS.find(c => c.id === destination.droppableId);
    console.log('   matched destCol =', destCol);

    if (!destCol) {
      console.warn(
        `⚠️  Could not find a column with id="${destination.droppableId}"`
      );
      return;
    }

    // call your handler, e.g. PUT /api/ats/applicants/:id/status
    console.log(`   calling onStatusChange(${draggableId}, "${destCol.label}")`);
    onStatusChange(draggableId, destCol.label);
  }

  return (
    <div className="bg-white rounded-xl shadow p-6 overflow-auto">
      <h2 className="text-lg font-medium mb-4">Applicant Status Workflow</h2>
      {loading && <p>Loading…</p>}

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex space-x-4 overflow-auto">
          {ATS_COLUMNS.map(col => (
            <div key={col.id} className="flex-shrink-0 w-64">
              <h3 className="font-medium mb-2">{col.label}</h3>

              <Droppable droppableId={col.id}>
                {provided => {
                  console.log('🔹 Mounted droppable:', col.id);
                  return (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className="min-h-[100px] space-y-2 bg-gray-50 p-2 rounded"
                    >
                      {buckets[col.id].map((app, idx) => (
                        <Draggable
                          key={app.id}
                          draggableId={`${app.id}`}
                          index={idx}
                        >
                          {dragProvided => (
                            <div
                              ref={dragProvided.innerRef}
                              {...dragProvided.draggableProps}
                              {...dragProvided.dragHandleProps}
                              onClick={() => onSelectApplicant(app)}
                              className="bg-white rounded p-2 cursor-pointer hover:bg-gray-100"
                            >
                              {/* Applicant name */}
                              <div className="font-medium">{app.name}</div>
                              {/* Job title if present */}
                              {app.job && (
                                <div className="text-xs text-gray-500">
                                  {app.job}
                                </div>
                              )}
                              {/* Interview time if scheduled */}
                              {app.interview_time && (
                                <div className="text-xs text-gray-700 mt-1">
                                  {new Date(app.interview_time).toLocaleString()}
                                </div>
                              )}
                              {/* Meeting link if given */}
                              {app.meeting_link && (
                                <a
                                  href={app.meeting_link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-blue-600 underline mt-1 block"
                                >
                                  Meeting link
                                </a>
                              )}
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  );
                }}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}
