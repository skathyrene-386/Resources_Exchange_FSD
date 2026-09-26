const ExchangeRequest = require('../models/ExchangeRequest');
const Resource = require('../models/Resource');

// @desc    Send an exchange request for a resource
// @route   POST /api/requests
// @access  Private
const createRequest = async (req, res, next) => {
  try {
    const { resourceId, message } = req.body;

    // Validation
    if (!resourceId) {
      return res.status(400).json({ message: 'Resource ID is required' });
    }
    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Please enter a message for the exchange request' });
    }

    const resource = await Resource.findById(resourceId);
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    // Owner cannot request exchange for their own resource
    if (resource.owner.toString() === req.user._id.toString()) {
      return res
        .status(400)
        .json({ message: 'You cannot request an exchange for your own resource' });
    }

    // Check if resource is already accepted by someone else
    if (resource.status === 'Accepted') {
      return res
        .status(400)
        .json({ message: 'This resource has already been accepted in an exchange' });
    }

    // Check if user already submitted a pending request for this resource
    const existingPending = await ExchangeRequest.findOne({
      resource: resource._id,
      requester: req.user._id,
      status: 'Pending',
    });
    if (existingPending) {
      return res
        .status(400)
        .json({ message: 'You already have a pending exchange request for this resource' });
    }

    const newRequest = await ExchangeRequest.create({
      resource: resource._id,
      requester: req.user._id,
      owner: resource.owner,
      message: message.trim(),
      status: 'Pending',
    });

    // Mark resource status as Pending if it was Available
    if (resource.status === 'Available') {
      resource.status = 'Pending';
      await resource.save();
    }

    const populated = await ExchangeRequest.findById(newRequest._id)
      .populate('resource', 'title category condition status')
      .populate('requester', 'name email')
      .populate('owner', 'name email');

    res.status(201).json({
      message: 'Exchange request sent successfully',
      request: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get exchange requests (sent and/or received)
// @route   GET /api/requests
// @access  Private
const getRequests = async (req, res, next) => {
  try {
    const { type } = req.query; // 'sent' or 'received' or omitted
    const filter = {};

    if (type === 'sent') {
      filter.requester = req.user._id;
    } else if (type === 'received') {
      filter.owner = req.user._id;
    } else {
      filter.$or = [{ requester: req.user._id }, { owner: req.user._id }];
    }

    const requests = await ExchangeRequest.find(filter)
      .populate('resource', 'title description category condition status')
      .populate('requester', 'name email')
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept exchange request
// @route   PUT /api/requests/:id/accept
// @access  Private (Owner only)
const acceptRequest = async (req, res, next) => {
  try {
    const request = await ExchangeRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Exchange request not found' });
    }

    // Only resource owner can accept
    if (request.owner.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: 'You are not authorized to accept this request' });
    }

    if (request.status !== 'Pending') {
      return res
        .status(400)
        .json({ message: `Request is already ${request.status.toLowerCase()}` });
    }

    request.status = 'Accepted';
    await request.save();

    // Update resource status to Accepted
    await Resource.findByIdAndUpdate(request.resource, { status: 'Accepted' });

    // Automatically reject other pending requests for the same resource
    await ExchangeRequest.updateMany(
      {
        resource: request.resource,
        _id: { $ne: request._id },
        status: 'Pending',
      },
      { status: 'Rejected' }
    );

    const populated = await ExchangeRequest.findById(request._id)
      .populate('resource', 'title category condition status')
      .populate('requester', 'name email')
      .populate('owner', 'name email');

    res.status(200).json({
      message: 'Exchange request accepted successfully',
      request: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject exchange request
// @route   PUT /api/requests/:id/reject
// @access  Private (Owner only)
const rejectRequest = async (req, res, next) => {
  try {
    const request = await ExchangeRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Exchange request not found' });
    }

    // Only resource owner can reject
    if (request.owner.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: 'You are not authorized to reject this request' });
    }

    if (request.status !== 'Pending') {
      return res
        .status(400)
        .json({ message: `Request is already ${request.status.toLowerCase()}` });
    }

    request.status = 'Rejected';
    await request.save();

    // Check if any other pending requests remain for this resource
    const remainingPending = await ExchangeRequest.countDocuments({
      resource: request.resource,
      status: 'Pending',
      _id: { $ne: request._id },
    });

    // If no remaining pending requests, mark resource back to Available
    if (remainingPending === 0) {
      await Resource.findByIdAndUpdate(request.resource, { status: 'Available' });
    }

    const populated = await ExchangeRequest.findById(request._id)
      .populate('resource', 'title category condition status')
      .populate('requester', 'name email')
      .populate('owner', 'name email');

    res.status(200).json({
      message: 'Exchange request rejected',
      request: populated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getRequests,
  acceptRequest,
  rejectRequest,
};
