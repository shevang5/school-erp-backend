const express = require("express");
const AcademicYear = require("../models/AcademicYear");
const ClassRoom = require("../models/ClassRoom");
const Enrollment = require("../models/Enrollment");
const Attendance = require("../models/Attendance");
const Marks = require("../models/Marks");

const router = express.Router();

router.get("/attendance", async (req, res) => {
  const { grade, section, rollNo } = req.query;

  const year = await AcademicYear.findOne({ isActive: true });
  if (!year) return res.status(404).json({ msg: "No active year" });

  const classroom = await ClassRoom.findOne({
    grade,
    section,
    academicYearId: year._id
  });
  if (!classroom) return res.status(404).json({ msg: "Class not found" });

  const enrollment = await Enrollment.findOne({
    classRoomId: classroom._id,
    rollNo,
    status: "active"
  }).populate("studentId");

  if (!enrollment)
    return res.status(404).json({ msg: "Student not found" });

  const attendance = await Attendance.find({
    enrollmentId: enrollment._id
  });

  res.json({
    studentName: enrollment.studentId.name,
    grade,
    section,
    attendance
  });
});


router.get("/results", async (req, res) => {
  const { grade, section, rollNo } = req.query;

  const year = await AcademicYear.findOne({ isActive: true });
  if (!year) return res.status(404).json({ msg: "No active year" });

  const classroom = await ClassRoom.findOne({
    grade,
    section,
    academicYearId: year._id
  });
  if (!classroom) return res.status(404).json({ msg: "Class not found" });

  const enrollment = await Enrollment.findOne({
    classRoomId: classroom._id,
    rollNo,
    status: "active"
  }).populate("studentId");

  if (!enrollment)
    return res.status(404).json({ msg: "Student not found" });

  const marks = await Marks.find({
    enrollmentId: enrollment._id
  });

  res.json({
    studentName: enrollment.studentId.name,
    grade,
    section,
    marks
  });
});


module.exports = router;
