const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Driver = require('./models/Driver');
const Booking = require('./models/Booking');

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect('mongodb+srv://root:root@actingdriver.quwhz3c.mongodb.net/?retryWrites=true&w=majority&appName=ActingDriver', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});


app.get('/api/drivers', async (req, res) => {
  const drivers = await Driver.find();
  res.json(drivers);
});


// server/server.js
app.post('/api/drivers', async (req, res) => {
  try {
    const { name, experience, phone, locationName, location } = req.body;

    // Validate location format if provided
    if (location) {
      if (
        !location.type ||
        location.type !== 'Point' ||
        !Array.isArray(location.coordinates) ||
        location.coordinates.length !== 2 ||
        location.coordinates.some(coord => typeof coord !== 'number')
      ) {
        return res.status(400).json({ error: "Invalid location format. It must be GeoJSON Point with coordinates [lon, lat]." });
      }
    }

    // Create new Driver instance
    const driver = new Driver({ name, experience, phone, locationName, location });

    await driver.save();
    res.json({ message: 'Driver application received' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Submission failed' });
  }
});




app.post('/api/bookings', async (req, res) => {
  const booking = new Booking(req.body);
  await booking.save();
  res.json({ message: 'Booking successful' });
});

app.listen(5000, () => {
  console.log('Server started on port 5000');
});

// Get all applicants (same as drivers here)
app.get('/api/applicants', async (req, res) => {
  try {
    const applicants = await Booking.find();
    res.json(applicants);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch applicants' });
  }
});

// Get drivers near given location
app.get('/api/drivers/near', async (req, res) => {
  const { lat, lon, maxDistance = 5000 } = req.query; // maxDistance in meters
  try {
    const drivers = await Driver.find({
      location: {
        $near: {
          $geometry: { type: "Point", coordinates: [parseFloat(lon), parseFloat(lat)] },
          $maxDistance: parseInt(maxDistance)
        }
      }
    });
    res.json(drivers);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch nearby drivers' });
  }
});

