const mongoose = require('mongoose');

const eventSchema = mongoose.Schema({
    name: {type: String, unique: true},
    description: String,
    venue: String,
    date: String,
    time: String,
    // Ticket tiers
    tiers: [{
        _id: false,
        name: String,
        price: Number,
        capacity: Number,
        available: Number
    }]
});

module.exports = mongoose.model('events', eventSchema);