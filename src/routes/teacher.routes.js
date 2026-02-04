const express = require("express");
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");
const Teacher = require("../models/Teacher");
const ClassRoom = require("../models/ClassRoom");
const Enrollment = require("../models/Enrollment");
const Attendance = require("../models/Attendance");
const Marks = require("../models/Marks");
const DailyAttendance = require("../models/DailyAttendance");
const StudentAttendance = require("../models/StudentAttendance");

const router = express.Router();

router.get("/my-class", auth, role("teacher"), async (req, res) => {
  const teacher = await Teacher.findOne({ userId: req.user.id });
  if (!teacher) return res.status(404).json({ msg: "Teacher not found" });

  const classroom = await ClassRoom.findOne({ classTeacherId: teacher._id });
  if (!classroom) return res.json({ msg: "No class assigned" });

  const students = await Enrollment.find({
    classRoomId: classroom._id,
    status: "active"
  }).populate("studentId");

  res.json({ classroom, students });
});


router.post("/attendance", auth, role("teacher"), async (req, res) => {
  const { enrollmentId, date, status } = req.body;

  const attendance = await Attendance.create({
    enrollmentId,
    date,
    status
  });

  res.json(attendance);
});

router.post("/marks", auth, role("teacher"), async (req, res) => {
  const { enrollmentId, subject, examName, marks, totalMarks } = req.body;

  const record = await Marks.create({
    enrollmentId,
    subject,
    examName,
    marks,
    totalMarks
  });

  res.json(record);
});



router.post("/bulk-attendance", auth, role("teacher"), async (req, res) => {
  const { date, records } = req.body;

  for (let r of records) {
    if (r.status === "P") {
      await StudentAttendance.updateOne(
        { enrollmentId: r.enrollmentId },
        { $inc: { totalPresent: 1 } },
        { upsert: true }
      );
    } else {
      await StudentAttendance.updateOne(
        { enrollmentId: r.enrollmentId },
        {
          $inc: { totalAbsent: 1 },
          $push: { absentDates: { date: new Date(date) } }
        },
        { upsert: true }
      );
    }
  }

  res.json({ msg: "Attendance saved (count-based model)" });
});



module.exports = router;