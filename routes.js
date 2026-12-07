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

module.exports = router;