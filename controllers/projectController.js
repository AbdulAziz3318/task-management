
const mongoose = require('mongoose');
const Project = require('../models/Project');
const Task = require('../models/Task');

const allowedFields = ['name', 'description', 'status'];
const allowedStatuses = ['active', 'completed', 'on-hold'];

const validateProjectInput = (body, isUpdate = false) => {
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

  if (Object.hasOwn(body, 'name')) {
    if (
      typeof body.name !== 'string' ||
      !body.name.trim() ||
      body.name.trim().length > 100
    ) {
      return 'Project name must contain 1 to 100 characters';
    }
  }

  if (Object.hasOwn(body, 'description')) {
    if (
      typeof body.description !== 'string' ||
      body.description.length > 1000
    ) {
      return 'Description must be at most 1000 characters';
    }
  }

  if (
    Object.hasOwn(body, 'status') &&
    !allowedStatuses.includes(body.status)
  ) {
    return 'Invalid project status';
  }

  return null;
};

// CREATE PROJECT
const createProject = async (req, res, next) => {
  try {
    const validationError = validateProjectInput(req.body);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const { name, description, status } = req.body;

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        message: 'Project name is required',
      });
    }

    const project = await Project.create({
      name: name.trim(),
      ...(description !== undefined
        ? { description: description.trim() }
        : {}),
      ...(status !== undefined ? { status } : {}),
      user: req.user.id,
    });

    return res.status(201).json({
      message: 'Project created successfully',
      project,
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL PROJECTS
const getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    const projectsWithTaskCount = await Promise.all(
      projects.map(async project => {
        const taskCount = await Task.countDocuments({
          project: project._id,
          user: req.user.id,
        });

        return {
          ...project.toObject(),
          taskCount,
        };
      })
    );

    return res.status(200).json({
      count: projects.length,
      projects: projectsWithTaskCount,
    });
  } catch (error) {
    next(error);
  }
};

// GET ONE PROJECT
const getProjectById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }

    const project = await Project.findOne({
      _id: id,
      user: req.user.id,
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const tasks = await Task.find({
      project: project._id,
      user: req.user.id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      project,
      taskCount: tasks.length,
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE PROJECT
const updateProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }

    const validationError = validateProjectInput(req.body, true);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const updates = {};

    for (const field of allowedFields) {
      if (Object.hasOwn(req.body, field)) {
        updates[field] =
          field === 'name' || field === 'description'
            ? req.body[field].trim()
            : req.body[field];
      }
    }

    const project = await Project.findOneAndUpdate(
      {
        _id: id,
        user: req.user.id,
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    return res.status(200).json({
      message: 'Project updated successfully',
      project,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE PROJECT
// Keep its tasks; simply detach them from the deleted project.
const deleteProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }

    const project = await Project.findOne({
      _id: id,
      user: req.user.id,
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    await Task.updateMany(
      {
        project: project._id,
        user: req.user.id,
      },
      {
        $set: { project: null },
      }
    );

    await Project.deleteOne({
      _id: project._id,
      user: req.user.id,
    });

    return res.status(200).json({
      message: 'Project deleted successfully. Its tasks were preserved.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
};
