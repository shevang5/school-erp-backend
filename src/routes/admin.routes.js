const express = require("express");
const AcademicYear = require("../models/AcademicYear");
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Teacher = require("../models/Teacher");
const ClassRoom = require("../models/ClassRoom");
// const AcademicYear = require("../models/AcademicYear");
const Student = require("../models/Student");
const Enrollment = require("../models/Enrollment");



const router = express.Router();

router.post("/academic-year", auth, role("admin"), async (req, res) => {
  const { year } = req.body;

  const academicYear = await AcademicYear.create({
    year,
    isActive: true
  });

  // deactivate others
  await AcademicYear.updateMany(
    { _id: { $ne: academicYear._id } },
    { isActive: false }
  );

  res.json(academicYear);
});


router.post("/teacher", auth, role("admin"), async (req, res) => {
  const { name, email, password, phone } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role: "teacher"
  });

  const teacher = await Teacher.create({
    userId: user._id,
    name,
    phone
  });

  res.json({ user, teacher });
});




router.post("/classroom", auth, role("admin"), async (req, res) => {
  const { grade, section, classTeacherId } = req.body;

  const academicYear = await AcademicYear.findOne({ isActive: true });
  if (!academicYear) {
    return res.status(400).json({ msg: "No active academic year" });
  }

  const classroom = await ClassRoom.create({
    grade,
    section,
    academicYearId: academicYear._id,
    classTeacherId
  });

  res.json(classroom);
});



router.post("/student", auth, role("admin"), async (req, res) => {
  const { name, dob, admissionNo } = req.body;

  const student = await Student.create({
    name,
    dob,
    admissionNo
  });

  res.json(student);
});



router.post("/enroll", auth, role("admin"), async (req, res) => {
  const { studentId, classRoomId, rollNo } = req.body;

  const enrollment = await Enrollment.create({
    studentId,
    classRoomId,
    rollNo
  });

  res.json(enrollment);
});


module.exports = router;