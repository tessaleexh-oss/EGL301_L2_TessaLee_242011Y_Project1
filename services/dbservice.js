const mongoose = require('mongoose');
const crypto = require('crypto');
const event = require("../models/event.js");
const booking = require("../models/booking.js");
const waitlist = require("../models/waitlist.js");

let db = {
    async connect() {
        try {
            await mongoose.connect('mongodb://127.0.0.1:27017/eventTicketingDB');
            return "Connected to Mongo DB";
        }
        catch(e) {
            console.log(e.message);
            throw new Error("Error connecting to Mongo DB");
        }
    },    
}

module.exports = db;