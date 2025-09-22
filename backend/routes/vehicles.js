const express = require('express');
const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');
const { calculateRideDuration } = require('../utils/rideDuration');
const router = express.Router();


router.post('/', async (req, res) => {
  try {
    const { name, capacityKg, tyres } = req.body;
    console.log({name});
    console.log({capacityKg});
    console.log({tyres});
    if (!name || !capacityKg || !tyres) {
      return res.status(400).json({ error: 'Invalid fields' });
    }
    const vehicle = new Vehicle({ name, capacityKg, tyres });
    await vehicle.save();
    res.status(201).json(vehicle);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.get('/available', async (req, res) => {
  try {
    const { capacityRequired, fromPincode, toPincode, startTime } = req.query;
    if (!capacityRequired || !fromPincode || !toPincode || !startTime) {
      return res.status(400).json({ error: 'Missing params' });
    }
    const start = new Date(startTime);
    const duration = calculateRideDuration(fromPincode, toPincode);
    const end = new Date(start.getTime() + duration * 60 * 60 * 1000); 

    
    const vehicles = await Vehicle.find({ capacityKg: { $gte: parseInt(capacityRequired) } });

    
    const available = [];
    for (let vehicle of vehicles) {
      const conflicts = await Booking.find({
        vehicleId: vehicle._id,
        $or: [
          { startTime: { $lt: end }, endTime: { $gt: start } }  // Overlap condition
        ]
      });
      if (conflicts.length === 0) {
        available.push({ ...vehicle.toObject(), estimatedRideDurationHours: duration });
      }
    }
    res.json(available);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;