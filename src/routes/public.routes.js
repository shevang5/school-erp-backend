const express = require("express");
const AcademicYear = require("../models/AcademicYear");
const ClassRoom = require("../models/ClassRoom");
const Enrollment = require("../models/Enrollment");
const Marks = require("../models/Marks");
const Attendance = require("../models/Attendance");
const DailyAttendance = require("../models/DailyAttendance");
const StudentAttendance = require("../models/StudentAttendance");
const StaffAttendance = require("../models/StaffAttendance");
const auth = require("../middleware/auth.middleware");




const router = express.Router();


// const DailyAttendance = require("../models/DailyAttendance");const StudentAttendance = require("../models/StudentAttendance");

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

  const record = await StudentAttendance.findOne({
    enrollmentId: enrollment._id
  });

  const totalPresent = record?.totalPresent || 0;
  const totalAbsent = record?.totalAbsent || 0;

  res.json({
    studentName: enrollment.studentId.name,
    grade,
    section,
    totalPresentDays: totalPresent,
    totalAbsentDays: totalAbsent,
    absentDates: record?.absentDates.map(a =>
      a.date.toISOString().split("T")[0]
    ) || []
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


// const StudentAttendance = require("../models/StudentAttendance");

router.get("/attendance-summary", async (req, res) => {
  const { grade, section, rollNo, month } = req.query;
  // month format: "2026-01"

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

  const record = await StudentAttendance.findOne({
    enrollmentId: enrollment._id
  });

  // Filter absent dates for selected month
  const [yearPart, monthPart] = month.split("-");
  const absentDates = (record?.absentDates || [])
    .filter(a => {
      const d = new Date(a.date);
      return (
        d.getFullYear() === Number(yearPart) &&
        d.getMonth() + 1 === Number(monthPart)
      );
    })
    .map(a => a.date.toISOString().split("T")[0]);

  const totalAbsent = absentDates.length;

  // Estimate working days in that month
  // (simple version: count of school days when attendance was taken)
  const workingDays = totalAbsent + (record?.totalPresent || 0);

  const presentDays = workingDays - totalAbsent;
  const percentage =
    workingDays === 0
      ? 0
      : Math.round((presentDays / workingDays) * 100);

  res.json({
    studentName: enrollment.studentId.name,
    grade,
    section,
    month,
    workingDays,
    absentDays: totalAbsent,
    presentDays,
    percentage,
    absentDates
  });
});

router.get("/staff/attendance-summary", auth, async (req, res) => {
  const { staffId, month } = req.query; // "2026-01"

  const [year, m] = month.split("-");

  const records = await StaffAttendance.find({
    staffId,
    date: {
      $gte: new Date(`${year}-${m}-01`),
      $lt: new Date(`${year}-${Number(m) + 1}-01`)
    }
  });

  const presentDays = records.filter(r => r.status === "P").length;
  const absentDays = records.filter(r => r.status === "A").length;
  const workingDays = records.length;
  const percentage =
    workingDays === 0 ? 0 : Math.round((presentDays / workingDays) * 100);

  res.json({
    month,
    workingDays,
    presentDays,
    absentDays,
    percentage,
    records: records.map(r => ({
      date: r.date.toISOString().split("T")[0],
      status: r.status
    }))
  });
});


module.exports = router;
