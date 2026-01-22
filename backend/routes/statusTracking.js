const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const AdoptionRequest = require('../models/AdoptionRequest');
const { getFormattedStatus, isValidTransition } = require('../utils/statusTracker');

/**
 * GET /api/adoption-requests/:id/status
 * Get status and history for an adoption request
 */
router.get('/:id/status', auth, async (req, res) => {
  try {
    const request = await AdoptionRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ error: 'Adoption request not found' });
    }

    // Only allow owner or pet owner to view
    if (request.requester.toString() !== req.user.id && request.petOwner.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const formattedStatus = getFormattedStatus(request);
    res.json(formattedStatus);
  } catch (error) {
    console.error('Error getting status:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * PUT /api/adoption-requests/:id/status
 * Update status (pet owner only)
 */
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { newStatus, note } = req.body;

    if (!newStatus) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const request = await AdoptionRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ error: 'Adoption request not found' });
    }

    // Only pet owner can update status
    if (request.petOwner.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Only pet owner can update status' });
    }

    // Validate transition
    if (!isValidTransition(request.status, newStatus)) {
      return res.status(400).json({
        error: `Cannot transition from ${request.status} to ${newStatus}`
      });
    }

    // Add to statusHistory
    if (!request.statusHistory) {
      request.statusHistory = [];
    }

    request.statusHistory.push({
      status: newStatus,
      changedAt: new Date(),
      changedBy: req.user.id,
      note: note || ''
    });

    request.status = newStatus;
    await request.save();

    const formattedStatus = getFormattedStatus(request);
    res.json({
      message: 'Status updated successfully',
      ...formattedStatus
    });
  } catch (error) {
    console.error('Error updating status:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
