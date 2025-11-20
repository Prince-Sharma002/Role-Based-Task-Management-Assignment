import React, { useEffect, useMemo, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

function TasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formValues, setFormValues] = useState({
    title: '',
    description: '',
    status: 'Pending',
    assignedTo: '',
    dueDate: '',
  });
  const [editingId, setEditingId] = useState(null);

  const canManageTasks = user && (user.role === 'Admin' || user.role === 'Manager');

  useEffect(() => {
    loadTasks();
    if (canManageTasks) {
      loadUsers();
    }
  }, [canManageTasks]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/tasks');
      setTasks(res.data);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to load tasks';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const res = await api.get('/users/assignable');
      setUsers(res.data);
    } catch (err) {
      
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormValues({ title: '', description: '', status: 'Pending', assignedTo: '', dueDate: '' });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      if (editingId) {
        const res = await api.put(`/tasks/${editingId}`, formValues);
        setTasks((prev) => prev.map((t) => (t._id === editingId ? res.data : t)));
      } else {
        const res = await api.post('/tasks', formValues);
        setTasks((prev) => [res.data, ...prev]);
      }
      resetForm();
      setShowForm(false);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to save task';
      setError(message);
    }
  };

  const handleEdit = (task) => {
    setEditingId(task._id);
    setFormValues({
      title: task.title || '',
      description: task.description || '',
      status: task.status || 'Pending',
      assignedTo: task.assignedTo ? task.assignedTo._id : '',
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Delete this task?');
    if (!confirmed) {
      return;
    }
    try {
      setError('');
      await api.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete task';
      setError(message);
    }
  };

  const handleStatusChange = async (task, newStatus) => {
    try {
      setError('');
      const res = await api.put(`/tasks/${task._id}`, { status: newStatus });
      setTasks((prev) => prev.map((t) => (t._id === task._id ? res.data : t)));
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update status';
      setError(message);
    }
  };

  const filteredTasks = useMemo(
    () =>
      tasks.filter((task) => {
        const query = search.trim().toLowerCase();
        const matchesSearch =
          query.length === 0 ||
          task.title.toLowerCase().includes(query) ||
          (task.description || '').toLowerCase().includes(query);
        const matchesStatus = !statusFilter || task.status === statusFilter;
        return matchesSearch && matchesStatus;
      }),
    [tasks, search, statusFilter]
  );

  const statusOptions = ['Pending', 'In Progress', 'Completed'];

  if (loading) {
    return <div>Loading tasks...</div>;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Tasks</h1>
        {canManageTasks && (
          <button
            className="btn btn-primary"
            onClick={() => {
              if (showForm && editingId === null) {
                setShowForm(false);
              } else {
                resetForm();
                setShowForm(true);
              }
            }}
          >
            {showForm ? 'Close form' : 'New Task'}
          </button>
        )}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {canManageTasks && showForm && (
        <div className="card mb-4">
          <div className="card-body">
            <h2 className="h5 mb-3">{editingId ? 'Edit Task' : 'Create Task'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Title</label>
                <input
                  name="title"
                  type="text"
                  className="form-control"
                  value={formValues.title}
                  onChange={handleFormChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Description</label>
                <textarea
                  name="description"
                  className="form-control"
                  rows="3"
                  value={formValues.description}
                  onChange={handleFormChange}
                />
              </div>
              <div className="row">
                <div className="col-md-4 mb-3">
                  <label className="form-label">Status</label>
                  <select
                    name="status"
                    className="form-select"
                    value={formValues.status}
                    onChange={handleFormChange}
                  >
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label">Due Date</label>
                  <input
                    name="dueDate"
                    type="date"
                    className="form-control"
                    value={formValues.dueDate}
                    onChange={handleFormChange}
                  />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label">Assigned To</label>
                  <select
                    name="assignedTo"
                    className="form-select"
                    value={formValues.assignedTo}
                    onChange={handleFormChange}
                  >
                    <option value="">Unassigned</option>
                    {users.map((u) => (
                      <option key={u._id} value={u._id}>
                        {u.name} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update Task' : 'Create Task'}
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="row mb-3">
        <div className="col-md-6 mb-2">
          <input
            type="text"
            className="form-control"
            placeholder="Search by title or description"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="col-md-3 mb-2">
          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All statuses</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-striped align-middle">
          <thead>
            <tr>
              <th>Title</th>
              <th>Description</th>
              <th>Status</th>
              <th>Due Date</th>
              <th>Assigned To</th>
              <th>Created By</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTasks.map((task) => (
              <tr key={task._id}>
                <td>{task.title}</td>
                <td>{task.description}</td>
                <td>
                  {user && user.role === 'User' &&
                  task.assignedTo &&
                  task.assignedTo._id === user._id ? (
                    <select
                      className="form-select form-select-sm"
                      value={task.status}
                      onChange={(e) => handleStatusChange(task, e.target.value)}
                    >
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  ) : (
                    task.status
                  )}
                </td>
                <td>
                  {task.dueDate
                    ? new Date(task.dueDate).toLocaleDateString()
                    : ''}
                </td>
                <td>{task.assignedTo ? task.assignedTo.name : 'Unassigned'}</td>
                <td>{task.createdBy ? task.createdBy.name : ''}</td>
                <td>
                  {canManageTasks && (
                    <>
                      <button
                        className="btn btn-sm btn-outline-secondary me-2"
                        onClick={() => handleEdit(task)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(task._id)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TasksPage;
