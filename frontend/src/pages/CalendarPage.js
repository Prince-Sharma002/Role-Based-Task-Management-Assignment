import React, { useEffect, useMemo, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import api from '../api/axios';

import '@fullcalendar/common/main.css';
import '@fullcalendar/daygrid/main.css';
import '@fullcalendar/timegrid/main.css';

function CalendarPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showTaskModal, setShowTaskModal] = useState(false);

  useEffect(() => {
    const loadTasks = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await api.get('/tasks');
        setTasks(res.data || []);
      } catch (err) {
        const message = err.response?.data?.message || 'Failed to load tasks';
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    loadTasks();
  }, []);

  const events = useMemo(
    () =>
      tasks
        .map((task) => {
          const baseDate = task.dueDate || task.createdAt;
          if (!baseDate) {
            return null;
          }
          return {
            id: task._id,
            title: task.title,
            start: baseDate,
            allDay: true,
          };
        })
        .filter(Boolean),
    [tasks]
  );

  const tasksForSelectedDate = useMemo(() => {
    if (!selectedDate) return [];
    const target = new Date(selectedDate);
    return tasks.filter((task) => {
      const dateString = task.dueDate || task.createdAt;
      if (!dateString) return false;
      const d = new Date(dateString);
      return (
        d.getFullYear() === target.getFullYear() &&
        d.getMonth() === target.getMonth() &&
        d.getDate() === target.getDate()
      );
    });
  }, [tasks, selectedDate]);

  const handleDateClick = (info) => {
    setSelectedDate(info.dateStr);
  };

  const handleEventClick = (info) => {
    const task = tasks.find((t) => t._id === info.event.id);
    if (task) {
      setSelectedTask(task);
      setShowTaskModal(true);
    }
  };

  const handleCloseTaskModal = () => {
    setShowTaskModal(false);
    setSelectedTask(null);
  };

  if (loading) {
    return <div>Loading calendar...</div>;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Calendar</h1>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="mb-4">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay',
          }}
          events={events}
          dateClick={handleDateClick}
          eventClick={handleEventClick}
          height="auto"
        />
      </div>

      <div>
        <h2 className="h5 mb-3">
          {selectedDate
            ? `Tasks on ${new Date(selectedDate).toLocaleDateString()}`
            : 'Click a date to view tasks scheduled for that day'}
        </h2>
        {selectedDate && tasksForSelectedDate.length === 0 && (
          <p>No tasks scheduled for this date.</p>
        )}
        {selectedDate && tasksForSelectedDate.length > 0 && (
          <div className="list-group">
            {tasksForSelectedDate.map((task) => (
              <div key={task._id} className="list-group-item">
                <div className="d-flex justify-content-between">
                  <div>
                    <h5 className="mb-1">{task.title}</h5>
                    {task.description && <p className="mb-1">{task.description}</p>}
                    <small>
                      Status: {task.status}
                      {task.assignedTo && ` | Assigned to: ${task.assignedTo.name}`}
                    </small>
                  </div>
                  <div className="text-end">
                    <small>
                      Due:{' '}
                      {task.dueDate
                        ? new Date(task.dueDate).toLocaleDateString()
                        : 'Not set'}
                    </small>
                    <br />
                    <small>
                      Created by: {task.createdBy ? task.createdBy.name : 'Unknown'}
                    </small>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showTaskModal && selectedTask && (
        <>
          <div className="modal fade show" style={{ display: 'block' }}>
            <div className="modal-dialog">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">{selectedTask.title}</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={handleCloseTaskModal}
                  ></button>
                </div>
                <div className="modal-body">
                  {selectedTask.description && <p>{selectedTask.description}</p>}
                  <p>
                    <strong>Status:</strong> {selectedTask.status}
                  </p>
                  {selectedTask.assignedTo && (
                    <p>
                      <strong>Assigned to:</strong> {selectedTask.assignedTo.name}
                    </p>
                  )}
                  <p>
                    <strong>Due date:</strong>{' '}
                    {selectedTask.dueDate
                      ? new Date(selectedTask.dueDate).toLocaleDateString()
                      : 'Not set'}
                  </p>
                  <p>
                    <strong>Created by:</strong>{' '}
                    {selectedTask.createdBy ? selectedTask.createdBy.name : 'Unknown'}
                  </p>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleCloseTaskModal}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div
            className="modal-backdrop fade show"
            onClick={handleCloseTaskModal}
          ></div>
        </>
      )}
    </div>
  );
}

export default CalendarPage;
