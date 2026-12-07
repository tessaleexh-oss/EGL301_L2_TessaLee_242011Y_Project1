const mongoose = require('mongoose');

const waitlistSchema = mongoose.Schema({
    eventId: String,
    tier: String,
    attendeeName: String,
    attendeeEmail: String,
    // Status -> Waiting or Promoted
    status: {type: String, default: "Waiting"},
});

module.exports = mongoose.model('waitlists', waitlistSchema);