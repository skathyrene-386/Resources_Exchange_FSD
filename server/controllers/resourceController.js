const Resource = require('../models/Resource');
const ExchangeRequest = require('../models/ExchangeRequest');

// @desc    Create a new resource
// @route   POST /api/resources
// @access  Private
const createResource = async (req, res, next) => {
  try {
    const { title, description, category, condition } = req.body;

    // Backend Validation
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Title is required' });
    }
    if (!description || !description.trim()) {
      return res.status(400).json({ message: 'Description is required' });
    }
    if (!category || !category.trim()) {
      return res.status(400).json({ message: 'Category is required' });
    }
    if (!condition || !condition.trim()) {
      return res.status(400).json({ message: 'Condition is required' });
    }

    const validConditions = ['New', 'Like New', 'Good', 'Fair'];
    if (!validConditions.includes(condition)) {
      return res.status(400).json({
        message: 'Invalid condition. Choose from: New, Like New, Good, Fair',
      });
    }

    const resource = await Resource.create({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      condition: condition.trim(),
      owner: req.user._id,
      status: 'Available',
    });

    const populatedResource = await Resource.findById(resource._id).populate(
      'owner',
      'name email'
    );

    res.status(201).json({
      message: 'Resource added successfully',
      resource: populatedResource,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all resources (with optional filters: search, category, status, mine)
// @route   GET /api/resources
// @access  Public (or semi-public; displays resources to all)
const getResources = async (req, res, next) => {
  try {
    const { search, category, status, mine } = req.query;
    const filter = {};

    // Filter by ownership if mine=true
    if (mine === 'true' && req.session && req.session.userId) {
      filter.owner = req.session.userId;
    }

    // Filter by category
    if (category && category !== 'All') {
      filter.category = category;
    }

    // Filter by status
    if (status) {
      filter.status = status;
    }

    // Text search on title or description
    if (search && search.trim()) {
      filter.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const resources = await Resource.find(filter)
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: resources.length,
      resources,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single resource by ID
// @route   GET /api/resources/:id
// @access  Public
const getResourceById = async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.id).populate(
      'owner',
      'name email'
    );

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    res.status(200).json({ resource });
  } catch (error) {
    next(error);
  }
};

// @desc    Update resource
// @route   PUT /api/resources/:id
// @access  Private (Owner only)
const updateResource = async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    // Authorization check
    if (resource.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to edit this resource' });
    }

    const { title, description, category, condition, status } = req.body;

    // Validation
    if (title !== undefined && !title.trim()) {
      return res.status(400).json({ message: 'Title cannot be empty' });
    }
    if (description !== undefined && !description.trim()) {
      return res.status(400).json({ message: 'Description cannot be empty' });
    }
    if (category !== undefined && !category.trim()) {
      return res.status(400).json({ message: 'Category cannot be empty' });
    }
    if (condition !== undefined) {
      const validConditions = ['New', 'Like New', 'Good', 'Fair'];
      if (!validConditions.includes(condition)) {
        return res.status(400).json({
          message: 'Invalid condition. Choose from: New, Like New, Good, Fair',
        });
      }
    }
    if (status !== undefined) {
      const validStatuses = ['Available', 'Pending', 'Accepted', 'Rejected'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
      }
    }

    // Apply updates
    if (title) resource.title = title.trim();
    if (description) resource.description = description.trim();
    if (category) resource.category = category.trim();
    if (condition) resource.condition = condition.trim();
    if (status) resource.status = status;

    const updatedResource = await resource.save();
    const populated = await Resource.findById(updatedResource._id).populate(
      'owner',
      'name email'
    );

    res.status(200).json({
      message: 'Resource updated successfully',
      resource: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete resource
// @route   DELETE /api/resources/:id
// @access  Private (Owner only)
const deleteResource = async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    // Authorization check
    if (resource.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to delete this resource' });
    }

    // Delete associated exchange requests as well
    await ExchangeRequest.deleteMany({ resource: resource._id });

    // Delete the resource
    await Resource.findByIdAndDelete(resource._id);

    res.status(200).json({ message: 'Resource deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createResource,
  getResources,
  getResourceById,
  updateResource,
  deleteResource,
};
