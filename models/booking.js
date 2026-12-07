const mongoose = require('mongoose');

const bookingSchema = mongoose.Schema({
    eventId: String,
    tier: String,
    price: Number,
    attendeeName: String,
    attendeeEmail: String,
    confirmationCode: {type: String, unique: true},
    // Status -> confirmed or cancelled
    status: {type: String, default: "confirmed"}
}, {timestamps: true});

module.exports = mongoose.model('bookings', bookingSchema);