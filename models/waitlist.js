const mongoose = require('mongoose');

const waitlistSchema = mongoose.Schema({
    eventId: String,
    tier: String,
    attendeeName: String,
    attendeeEmail: String,
    // Status -> waiting or promoted
    status: {type: String, default: "waiting"}
}, {timestamps: true});

module.exports = mongoose.model('waitlists', waitlistSchema);