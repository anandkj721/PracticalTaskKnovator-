const express = require('express');
const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const { calculateRideDuration } = require('../utils/rideDuration');
const router = express.Router();


router.post('/', async (req, res) => {
  try {
    const { vehicleId, fromPincode, toPincode, startTime, customerId } = req.body;
    if (!vehicleId || !fromPincode || !toPincode || !startTime || !customerId) {
      return res.status(400).json({ error: 'Missing fields' });
    }

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

    const start = new Date(startTime);
    const duration = calculateRideDuration(fromPincode, toPincode);
    const end = new Date(start.getTime() + duration * 60 * 60 * 1000);

   
    const conflicts = await Booking.find({
      vehicleId,
      $or: [
        { startTime: { $lt: end }, endTime: { $gt: start } }
      ]
    });
    if (conflicts.length > 0) {
      return res.status(409).json({ error: 'Vehicle unavailable' });
    }

    const booking = new Booking({ vehicleId, fromPincode, toPincode, startTime: start, endTime: end, customerId });
    await booking.save();
    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;