const express = require("express");
const router = express.Router();
const EducationController = require("../controllers/EducationController");
const auth = require("../middleware/auth");


const use = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};


router.post("/createEducation", auth, use(EducationController.createEducation));
router.get("/getEducationByStudent/:studentId", auth, use(EducationController.getEducationByStudent));
router.get("/getAllEducation", auth, use(EducationController.getAllEducation));
router.get("/getAllEducationWithStudents", auth, use(EducationController.getAllEducationWithStudents));
router.get("/getSingleEducation/:id", auth, use(EducationController.getSingleEducation));
router.put("/updateEducation/:id", auth, use(EducationController.updateEducation));
router.delete("/deleteEducation/:id", auth, use(EducationController.deleteEducation));

module.exports = router;
