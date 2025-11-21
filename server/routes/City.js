const express = require ("express");
const router = express.Router();
const CityController = require("../controllers/CityController");


const use = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
}   


router.get('/getStates', use(CityController.getStates));
router.get('/getCitiesbyState/:stateName', use(CityController.getCitiesbyState));

module.exports = router;
