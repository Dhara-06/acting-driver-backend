const mongoose = require('mongoose');

const DriverSchema = new mongoose.Schema({
  name: String,
  experience: String,
  phone: String,
  locationName: String,
  location: {
  type: {
    type: String,
    enum: ['Point'],
    
  },
  coordinates: {
    type: [Number],
    
  }
}
});

DriverSchema.index({ location: "2dsphere" });

module.exports = mongoose.model('Driver', DriverSchema);
