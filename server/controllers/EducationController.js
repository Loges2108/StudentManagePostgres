const Education = require("../database/models/Education");
const Student = require("../database/models/Student");


exports.createEducation = async (req, res) => {
  try {
    const {
      studentId,
      qualification,
      institutionName,
      courseOrStream,
      yearOfPassing,
      marksOrPercentage
    } = req.body;

   
    const student = await Student.findByPk(studentId);
    if (!student) {
      return res.status(404).json({ message: "Student not found." });
    }

    
    const existing = await Education.findOne({ where: { studentId } });
    if (existing) {
      return res.status(400).json({ message: "Education already exists for this student." });
    }

    const education = await Education.create({
      studentId,
      qualification,
      institutionName,
      courseOrStream,
      yearOfPassing,
      marksOrPercentage
    });

    res.json({
      message: "Education details added successfully!",
      education
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


exports.getEducationByStudent = async (req, res) => {
  try {
    const studentId = req.params.studentId;

    const education = await Education.findOne({
      where: { studentId },
      include: [{ model: Student }]
    });

    if (!education) {
      return res.status(404).json({ message: "Education not found for this student." });
    }

    res.json({
      message: "Education fetched successfully!",
      education
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


exports.getAllEducation = async (req, res) => {
  try {
    const educations = await Education.findAll();
    res.json(educations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all education records with students
exports.getAllEducationWithStudents = async (req, res) => {
  try {
    const educations = await Education.findAll({
      include: [{ model: Student }]
    });

    res.json({
      message: "All education records with students fetched successfully!",
      count: educations.length,
      educations
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


exports.getSingleEducation = async (req, res) => {
  try {
    const id = req.params.id;
    const education = await Education.findByPk(id);

    if (!education) {
      return res.status(404).json({ message: "Education record not found" });
    }

    res.json({
      message: "Education record fetched successfully!",
      education
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


exports.updateEducation = async (req, res) => {
  try {
    const id = req.params.id;
    const {
      studentId,
      qualification,
      institutionName,
      courseOrStream,
      yearOfPassing,
      marksOrPercentage
    } = req.body;

    const education = await Education.findByPk(id);
    if (!education) {
      return res.status(404).json({ message: "Education record not found" });
    }

    await education.update({
      studentId,
      qualification,
      institutionName,
      courseOrStream,
      yearOfPassing,
      marksOrPercentage
    });

    res.json({
      message: "Education updated successfully!",
      education
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


exports.deleteEducation = async (req, res) => {
  try {
    const id = req.params.id;

    const education = await Education.findByPk(id);
    if (!education) {
      return res.status(404).json({ message: "Education record not found" });
    }

    await education.destroy();

    res.json({ message: "Education deleted successfully!" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteEducationByStudent = async (studentId) => {
  try {
    await Education.destroy({ where: { studentId } });
    return true;
  } catch (error) {
    console.error("Error deleting education:", error.message);
    return false;
  }
};
