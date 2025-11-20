// server/routes/Student.js
const express = require("express");
const router = express.Router();
const StudentController = require("../controllers/StudentController")
const auth = require("../middleware/auth");
const upload = require("../middleware/upload");

const use = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

router.post("/createStudent", upload.single("photo"), use(StudentController.createStudents));
router.get("/getAllStudents", auth, use(StudentController.getAllStudents));
router.get("/getStudent/:id", auth, use(StudentController.getStudentById));
router.put("/updateStudent/:id", auth, upload.single("photo"), use(StudentController.updateStudent));
router.delete("/deleteStudent/:id", auth, use(StudentController.deleteStudent));
router.get("/checkEmail", auth, use(StudentController.checkEmail));
router.post("/login", use(StudentController.loginStudent));
router.post("/forgot-password", use(StudentController.forgotPassword));
router.post("/verify-otp", use(StudentController.verifyOTP));
router.post("/reset-password", use(StudentController.resetPassword));
router.get("/presigned-url", use(StudentController.getPresignedUrl));

module.exports = router;
