const express = require('express');
const router = express.Router();
const db = require('./services/dbservice.js');

router.use(express.urlencoded({
    extended: true
}));

db.connect()
.then(function(response){
    console.log(response);
})
.catch(function(error){
    console.log(error.message);
});

// Use Case 1: Create an event
router.post('/api/events', function(req, res){
    let data = req.body;
    db.addEvent(data.name, data.description, data.venue, data.date, data.time)
    .then(function(response){
        res.status(200).json({"message": response});
    })
    .catch(function(error){
        res.status(500).json({"message": error.message});
    });
});

// Use Case 2: Add a ticket tier (e.g. VIP, General) to an event
router.post('/api/events/:id/tiers', function(req, res){
    let id = req.params.id;
    let data = req.body;
    db.addTier(id, data.name, data.price, data.capacity)
    .then(function(response){
        res.status(200).json({"message": response});
    })
    .catch(function(error){
        res.status(500).json({"message": error.message});
    });
});

// Use Case 3: Get all events with the tickets available in each tier
router.get('/api/events', function(req, res){
    db.getAllEvents()
    .then(function(response){
        res.status(200).json(response);
    })
    .catch(function(error){
        res.status(500).json({"message": error.message});
    });
});

// Use Case 4: Book a ticket (or join the waitlist if the tier is fully booked)
router.post('/api/bookings', function(req, res){
    let data = req.body;
    db.bookTicket(data.eventId, data.tier, data.attendeeName, data.attendeeEmail)
    .then(function(response){
        if(response.status == "notfound") {
            res.status(404).json(response);
        } else if(response.status == "duplicate") {
            res.status(409).json(response);
        } else {
            res.status(200).json(response);
        }
    })
    .catch(function(error){
        res.status(500).json({"message": error.message});
    });
});

// Use Case 5: Verify a digital booking confirmation using its confirmation code
router.get('/api/bookings/confirmation/:code', function(req, res){
    let code = req.params.code;
    db.getBookingByCode(code)
    .then(function(response){
        if(!response) {
            res.status(404).json({"message": "Confirmation code not found"});
        } else {
            res.status(200).json(response);
        }
    })
    .catch(function(error){
        res.status(500).json({"message": error.message});
    });
});

// Use Case 6: Cancel a booking. The first person on the waitlist (if any) gets the seat
router.delete('/api/bookings/:id', function(req, res){
    let id = req.params.id;
    db.cancelBooking(id)
    .then(function(response){
        if(!response) {
            res.status(404).json({"message": "Active booking not found"});
        } else {
            res.status(200).json({"message": "Booking cancelled", "promotedFromWaitlist": response.promoted});
        }
    })
    .catch(function(error){
        res.status(500).json({"message": error.message});
    });
});

// Use Case 7: View the waitlist of an event in queue order
router.get('/api/events/:id/waitlist', function(req, res){
    let id = req.params.id;
    db.getWaitlistByEvent(id)
    .then(function(response){
        res.status(200).json(response);
    })
    .catch(function(error){
        res.status(500).json({"message": error.message});
    });
});

module.exports = router;