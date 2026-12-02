
const mongoose = require('mongoose');
const Task = require('../models/Task');
const Project = require('../models/Project');

const allowedStatuses = ['pending', 'in-progress', 'completed'];
const allowedFields = ['title', 'description', 'status', 'projectId'];

const validateTaskInput = (body, isUpdate = false) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be a JSON object';
  }

  const keys = Object.keys(body);

  if (keys.some(key => !allowedFields.includes(key))) {
    return 'Request contains unsupported fields';
  }

  if (isUpdate && keys.length === 0) {
    return 'Provide at least one field to update';
  }

  if (Object.hasOwn(body, 'title')) {
    if (
      typeof body.title !== 'string' ||
      !body.title.trim() ||
      body.title.trim().length > 150
    ) {
      return 'Title must contain 1 to 150 characters';
    }
  }

  if (Object.hasOwn(body, 'description')) {
    if (
      typeof body.description !== 'string' ||
      body.description.length > 2000
    ) {
      return 'Description must be a string of at most 2000 characters';
    }
  }

  if (
    Object.hasOwn(body, 'status') &&
    !allowedStatuses.includes(body.status)
  ) {
    return 'Status must be pending, in-progress, or completed';
  }

  if (
    Object.hasOwn(body, 'projectId') &&
    body.projectId !== null &&
    body.projectId !== '' &&
    !mongoose.isValidObjectId(body.projectId)
  ) {
    return 'Invalid project ID';
  }

  return null;
};

// Verify that the project belongs to the logged-in user.
const getOwnedProject = async (projectId, userId) => {
  if (!projectId) return null;

  return Project.findOne({
    _id: projectId,
    user: userId,
  });
};

// CREATE TASK
const createTask = async (req, res, next) => {
  try {
    const validationError = validateTaskInput(req.body);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const { title, description, status, projectId } = req.body;

    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({
        message: 'Task title is required',
      });
    }

    let project = null;

    if (projectId) {
      project = await getOwnedProject(projectId, req.user.id);

      if (!project) {
        return res.status(404).json({
          message: 'Project not found',
        });
      }
    }

    const task = await Task.create({
      title: title.trim(),
      ...(description !== undefined
        ? { description: description.trim() }
        : {}),
      ...(status !== undefined ? { status } : {}),
      user: req.user.id,
      project: project ? project._id : null,
    });

    return res.status(201).json({
      message: 'Task created successfully',
      task,
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL TASKS OR FILTER BY PROJECT
const getTasks = async (req, res, next) => {
  try {
    const filter = {
      user: req.user.id,
    };

    if (req.query.projectId) {
      if (!mongoose.isValidObjectId(req.query.projectId)) {
        return res.status(400).json({
          message: 'Invalid project ID',
        });
      }

      const project = await getOwnedProject(
        req.query.projectId,
        req.user.id
      );

      if (!project) {
        return res.status(404).json({
          message: 'Project not found',
        });
      }

      filter.project = project._id;
    }

    const tasks = await Task.find(filter)
      .populate('project', 'name status')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE TASK
const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid task ID',
      });
    }

    const task = await Task.findOne({
      _id: id,
      user: req.user.id,
    }).populate('project', 'name status');

    if (!task) {
      return res.status(404).json({
        message: 'Task not found',
      });
    }

    return res.status(200).json({ task });
  } catch (error) {
    next(error);
  }
};

// UPDATE TASK
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid task ID',
      });
    }

    const validationError = validateTaskInput(req.body, true);

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    const updates = {};

    for (const field of ['title', 'description', 'status']) {
      if (Object.hasOwn(req.body, field)) {
        updates[field] =
          field === 'title' || field === 'description'
            ? req.body[field].trim()
            : req.body[field];
      }
    }

    if (Object.hasOwn(req.body, 'projectId')) {
      const { projectId } = req.body;

      if (projectId === null || projectId === '') {
        updates.project = null;
      } else {
        const project = await getOwnedProject(projectId, req.user.id);

        if (!project) {
          return res.status(404).json({
            message: 'Project not found',
          });
        }

        updates.project = project._id;
      }
    }

    const task = await Task.findOneAndUpdate(
      {
        _id: id,
        user: req.user.id,
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).populate('project', 'name status');

    if (!task) {
      return res.status(404).json({
        message: 'Task not found',
      });
    }

    return res.status(200).json({
      message: 'Task updated successfully',
      task,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE TASK
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid task ID',
      });
    }

    const task = await Task.findOneAndDelete({
      _id: id,
      user: req.user.id,
    });

    if (!task) {
      return res.status(404).json({
        message: 'Task not found',
      });
    }

    return res.status(200).json({
      message: 'Task deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
