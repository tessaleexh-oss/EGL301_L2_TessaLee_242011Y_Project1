const mongoose = require('mongoose');

const bookingSchema = mongoose.Schema({
    eventId: String,
    tier: String,
    price: Number,
    attendeeName: String,
    attendeeEmail: String,
    confirmationCode: {type: String, unique: true},
    // Status -> Confirmed or Cancelled
    status: {type: String, default: "Confirmed"}
});

module.exports = mongoose.model('bookings', bookingSchema);