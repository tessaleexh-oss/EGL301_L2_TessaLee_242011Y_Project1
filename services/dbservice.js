const mongoose = require('mongoose');
const crypto = require('crypto');
const event = require("../models/event.js");
const booking = require("../models/booking.js");
const waitlist = require("../models/waitlist.js");

// Reduce the available seats of a tier by 1 and create a booking.
// The seat is reserved in a single update so two people cannot take the last seat.
// Returns null if the tier is fully booked.
async function reserveAndBook(attendeeName, attendeeEmail, eventId, tierName) {
    let reserved = await event.findOneAndUpdate(
        {_id: eventId, tiers: {$elemMatch: {name: tierName, available: {$gt: 0}}}},
        {$inc: {"tiers.$.available": -1}},
        {returnDocument: 'after'}
    );
    if (!reserved) return null;
    let tier = reserved.tiers.find(function(t){ return t.name == tierName; });
    // Generate a unique confirmation code e.g. EVT-9F3A1C2B
    let code = "EVT-" + crypto.randomBytes(4).toString('hex').toUpperCase();
    let result = await booking.create({
        eventId: eventId,
        tier: tierName,
        price: tier.price,
        attendeeName: attendeeName,
        attendeeEmail: attendeeEmail,
        confirmationCode: code
    });
    return result;
}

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
    async addEvent(name, description, venue, date, time) {
        try {
            await event.create({
                name: name,
                description: description,
                venue: venue,
                date: date,
                time: time
            });
            return `Event name: ${name} has been added`;
        }
        catch(e) {
            console.log(e.message);
            throw new Error(`Event name: ${name} was not added.`);
        }
    },
    // Add a ticket tier (e.g. VIP) to an event. All seats are available at the start.
    async addTier(eventId, name, price, capacity) {
        try {
            let result = await event.findByIdAndUpdate(eventId, {
                $push: {tiers: 
                    {
                        name: name, 
                        price: price, 
                        capacity: capacity, 
                        available: capacity
                    }
                }
            });
            if (!result) return "Unable to find event.";
            else return `Tier ${name} has been added`;
        } catch(e) {
            console.log(e.message);
            throw new Error("Error adding ticket tier");
        }
    },
    async getAllEvents() {
        try {
            let results = await event.find();
            return results;
        }
        catch(e) {
            console.log(e.message);
            throw new Error("Error retrieving events");
        }
    },
    // Book a ticket. If the tier is full, the attendee is added to the waitlist instead.
    async bookTicket(eventId, tierName, attendeeName, attendeeEmail) {
        try {
            let theEvent = await event.findById(eventId);
            if (!theEvent) return {
                status: "notfound", 
                message: "Event not found"
            };
            let found = theEvent.tiers.find(function(t){ 
                return t.name == tierName; 
            });
            if (!found) return {
                status: "notfound", 
                message: "Ticket tier not found"
            };

            let result = await reserveAndBook(attendeeName, attendeeEmail, eventId, tierName);
            if (result) {
                return {
                    status: "confirmed", 
                    message: "Booking confirmed", 
                    booking: result
                };
            }
            // Tier is fully booked. Check if this person is already waiting
            let existing = await waitlist.findOne({
                eventId: eventId,
                tier: tierName, 
                attendeeEmail: attendeeEmail, 
                status: "waiting"
            });
            if (existing) return {
                status: "duplicate",
                message: "You are already on the waitlist"
            };

            let entry = await waitlist.create({
                eventId: eventId, 
                tier: tierName, 
                attendeeName: attendeeName, 
                attendeeEmail: attendeeEmail
            });
            // Position = number of people waiting who joined before or at the same time
            let position = await waitlist.countDocuments({
                eventId: eventId,
                tier: tierName,
                status: "waiting", 
                createdAt: {$lte: entry.createdAt}
            });
            return {
                status: "waitlisted",
                message: "Tier is fully booked. You have been added to the waitlist",
                position: position
            };
        }
        catch(e) {
            console.log(e.message);
            throw new Error("Error booking ticket");
        }
    },
    async getBookingByCode(code) {
        try {
            let result = await booking.findOne({confirmationCode: code});
            return result;
        }
        catch(e) {
            console.log(e.message);
            throw new Error("Error retrieving booking");
        }
    },
    // Cancel a booking, free up the seat and give it to the first person on the waitlist
    async cancelBooking(bookingId) {
        try {
            let cancelled = await booking.findOneAndUpdate(
                {_id: bookingId, status: "confirmed"},
                {status: "cancelled"}
            );
            if (!cancelled) return null;
            await event.updateOne({_id: cancelled.eventId, "tiers.name": cancelled.tier}, {$inc: {"tiers.$.available": 1}});

            // Oldest waiting entry is promoted first
            let next = await waitlist.findOneAndUpdate(
                {eventId: cancelled.eventId, tier: cancelled.tier, status: "waiting"},
                {status: "promoted"},
                {sort: {createdAt: 1}}
            );
            let promoted = null;
            if (next) promoted = await reserveAndBook(next.attendeeName, next.attendeeEmail, cancelled.eventId, cancelled.tier);
            return {cancelled: cancelled, promoted: promoted};
        }
        catch(e) {
            console.log(e.message);
            throw new Error("Error cancelling booking");
        }
    },
    async getWaitlistByEvent(eventId) {
        try {
            let results = await waitlist.find({eventId: eventId, status: "waiting"}).sort({createdAt: 1});
            return results;
        }
        catch(e) {
            console.log(e.message);
            throw new Error("Error retrieving waitlist");
        }
    }
}

module.exports = db;