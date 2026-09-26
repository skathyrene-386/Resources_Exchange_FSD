const express = require('express');
const router = express.Router();
const {
  createRequest,
  getRequests,
  acceptRequest,
  rejectRequest,
} = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');

// All request routes require authentication
router.use(protect);

router.route('/')
  .post(createRequest)
  .get(getRequests);

router.put('/:id/accept', acceptRequest);
router.put('/:id/reject', rejectRequest);

module.exports = router;
