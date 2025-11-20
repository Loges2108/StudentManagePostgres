// server/controllers/StudentController.js
const  Student  = require("../database/models/Student");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { uploadToS3, deleteFromS3 } = require("../utils/s3Upload");
const { sendOTPEmail } = require("../utils/email");
const { getPresignedUrl } = require("../services/s3PreSign");
const { Op } = require("sequelize");
require("dotenv").config();

exports.createStudents = async (req, res) => {
  try {
    const {
      name,
      dob,
      contactNumber,
      email,
      rollNumber,
      activeStatus,
      gender,
      address1,
      address2,
      city,
      state,
      pincode,
      password,
    } = req.body;

    // check if email exists
    const existingEmail = await Student.findOne({ where: { email } });
    if (existingEmail) {
      return res.status(400).json({ message: "Email already exists. Please use another email." });
    }

    // check contactNumber unique
    const existingContact = await Student.findOne({ where: { contactNumber } });
    if (existingContact) {
      return res.status(400).json({ message: "Contact number already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let photoUrl = null;
    let photoKey = null;

    if (req.file) {
      const s3Upload = await uploadToS3({
        buffer: req.file.buffer,
        filename: req.file.originalname,
        mimetype: req.file.mimetype,
      });

      photoUrl = s3Upload.Location;
      photoKey = s3Upload.Key;
    }

    const student = await Student.create({
      name,
      dob,
      contactNumber,
      activeStatus: activeStatus === undefined ? true : activeStatus,
      email,
      rollNumber,
      gender,
      address1,
      address2,
      city,
      state,
      pincode,
      password: hashedPassword,
      photoUrl,
      photoKey,
    });

    res.json({
      message: "Student registered successfully!",
      student,
    });
  } catch (error) {
    console.error("createStudents error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getAllStudents = async (req, res) => {
  try {
    const students = await Student.findAll({
      attributes: { exclude: ["password", "otp", "otpExpires"] },
      order: [["created_at", "DESC"]],
    });
    res.json(students);
  } catch (error) {
    console.error("getAllStudents error:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.getStudentById = async (req, res) => {
  try {
    const id = req.params.id;
    const student = await Student.findByPk(id, {
      attributes: { exclude: ["password", "otp", "otpExpires"] },
    });
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (error) {
    console.error("getStudentById error:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    const id = req.params.id;
    const {
      name,
      dob,
      contactNumber,
      email,
      rollNumber,
      activeStatus,
      gender,
      address1,
      address2,
      city,
      state,
      pincode,
      password,
    } = req.body;

    // email uniqueness excluding current student
    const emailExists = await Student.findOne({
      where: { email, id: { [Op.ne]: id } },
    });

    if (emailExists) {
      return res.status(400).json({ message: "Email already exists. Please use another email." });
    }

    const student = await Student.findByPk(id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const updatedData = {
      name,
      dob,
      activeStatus,
      contactNumber,
      email,
      rollNumber,
      gender,
      address1,
      address2,
      city,
      state,
      pincode,
    };

    if (password) {
      updatedData.password = await bcrypt.hash(password, 10);
    }

    if (req.file) {
      if (student.photoKey) {
        await deleteFromS3(student.photoKey);
      }

      const s3Upload = await uploadToS3({
        buffer: req.file.buffer,
        filename: req.file.originalname,
        mimetype: req.file.mimetype,
      });

      updatedData.photoUrl = s3Upload.Location;
      updatedData.photoKey = s3Upload.Key;
    }

    await student.update(updatedData);

    // Return without sensitive fields
    const resp = student.toJSON();
    delete resp.password;
    delete resp.otp;
    delete resp.otpExpires;

    res.json({ message: "Student updated successfully!", student: resp });
  } catch (error) {
    console.error("updateStudent error:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    const id = req.params.id;
    const student = await Student.findByPk(id);
    if (!student) return res.status(404).json({ message: "Student not found" });

    if (student.photoKey) {
      await deleteFromS3(student.photoKey);
    }

    await student.destroy(); 

    res.json({ message: "Student deleted successfully!" });
  } catch (error) {
    console.error("deleteStudent error:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.checkEmail = async (req, res) => {
  try {
    const { email, id } = req.query;
    if (!email) return res.status(400).json({ exists: false });

    const where = { email };
    if (id) where.id = { [Op.ne]: id };

    const student = await Student.findOne({ where });
    res.json({ exists: !!student });
  } catch (error) {
    console.error("checkEmail error:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.loginStudent = async (req, res) => {
  try {
    const { email, password } = req.body;

    const student = await Student.findOne({ where: { email } });
    if (!student) return res.status(400).json({ message: "Invalid email" });

    if (!student.activeStatus) {
      return res.status(403).json({ message: "Your account is inactive. Please contact admin." });
    }

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid password." });

    const token = jwt.sign({ id: student.id, email: student.email }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.json({
      message: "Login successful",
      token,
      student: {
        id: student.id,
        name: student.name,
        activeStatus: student.activeStatus,
        email: student.email,
        photoUrl: student.photoUrl,
        photoKey: student.photoKey,
      },
    });
  } catch (error) {
    console.error("loginStudent error:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const student = await Student.findOne({ where: { email } });
    if (!student) return res.status(400).json({ message: "Email not found" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    student.otp = otp;
    student.otpExpires = new Date(Date.now() + 10 * 60 * 1000); 
    await student.save();

    await sendOTPEmail(email, otp);

    res.json({ message: "OTP sent to your email" });
  } catch (err) {
    console.error("forgotPassword error:", err);
    res.status(500).json({ message: err.message });
  }
};

exports.verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const student = await Student.findOne({ where: { email } });

    if (!student || !student.otp) {
      return res.status(400).json({ message: "OTP not requested" });
    }

    if (student.otpExpires < new Date()) {
      student.otp = null;
      student.otpExpires = null;
      await student.save();
      return res.status(400).json({ message: "OTP expired" });
    }

    if (student.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    const token = jwt.sign({ email: student.email }, process.env.JWT_SECRET, { expiresIn: "15m" });

    student.otp = null;
    student.otpExpires = null;
    await student.save();

    res.json({ message: "OTP verified", token });
  } catch (err) {
    console.error("verifyOTP error:", err);
    res.status(500).json({ message: err.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const student = await Student.findOne({ where: { email: decoded.email } });

    if (!student) return res.status(400).json({ message: "Student not found" });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    student.password = hashedPassword;
    await student.save();

    res.json({ message: "Password reset successfully" });
  } catch (err) {
    console.error("resetPassword error:", err);
    res.status(500).json({ message: err.message });
  }
};

exports.getPresignedUrl = async (req, res) => {
  try {
    const { key } = req.query;
    if (!key) return res.status(400).json({ error: "Missing file key" });

    const url = await getPresignedUrl(key);
    res.json({ url });
  } catch (err) {
    console.error("getPresignedUrl error:", err);
    res.status(500).json({ error: "Failed to generate presigned URL" });
  }
};
