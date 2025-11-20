const express = require('express');
const Task = require('../models/Task');
const User = require('../models/User');
const auth = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(auth);

router.get('/', async (req, res) => {
  try {
    const { role, id } = req.user;
    let query = {};

    if (role === 'Admin') {
      query = {};
    } else if (role === 'Manager') {
      query = { $or: [{ createdBy: id }, { assignedTo: id }] };
    } else {
      query = { assignedTo: id };
    }

    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email role')
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.post('/', authorizeRoles('Admin', 'Manager'), async (req, res) => {
  try {
    const { title, description, status, assignedTo, dueDate } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    let assignedUserId = assignedTo || null;
    if (assignedUserId) {
      const user = await User.findById(assignedUserId);
      if (!user) {
        return res.status(400).json({ message: 'Assigned user not found' });
      }
    }

    const data = {
      title,
      description,
      status,
      assignedTo: assignedUserId,
      createdBy: req.user.id,
    };

    if (dueDate) {
      data.dueDate = dueDate;
    }

    const task = await Task.create(data);

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email role')
      .populate('createdBy', 'name email role');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const { role, id } = req.user;

    if (role === 'Admin') {
    } else if (role === 'Manager' && task.createdBy.toString() !== id) {
      return res.status(403).json({ message: 'Access denied' });
    } else if (
      role === 'User' &&
      (!task.assignedTo || task.assignedTo._id.toString() !== id)
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(task);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const { role, id } = req.user;

    if (role === 'User') {
      if (!task.assignedTo || task.assignedTo.toString() !== id) {
        return res.status(403).json({ message: 'Access denied' });
      }
      if (req.body.status) {
        task.status = req.body.status;
      }
      await task.save();
      return res.json(task);
    }

    if (role === 'Manager' && task.createdBy.toString() !== id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const fields = ['title', 'description', 'status', 'assignedTo', 'dueDate'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });

    await task.save();
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const { role, id } = req.user;

    if (role === 'Admin') {
    } else if (role === 'Manager' && task.createdBy.toString() !== id) {
      return res.status(403).json({ message: 'Access denied' });
    } else {
      return res.status(403).json({ message: 'Access denied' });
    }

    await task.deleteOne();
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
