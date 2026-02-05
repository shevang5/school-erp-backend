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
const StaffAttendance = require("../models/StaffAttendance");
const TeacherAttendance = require("../models/TeacherAttendance");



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
  const { name, email, password, phone, subject } = req.body;

  if (!name || !email || !password || !subject) {
    return res.status(400).json({ msg: "Name, email, password and subject are required" });
  }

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
    phone,
    subject,   // ✅ now stored properly
  });

  res.json({ user, teacher });
});

router.get("/teachers", auth, role("admin"), async (req, res) => {
  const teachers = await Teacher.find().populate("userId", "email role");

  res.json(
    teachers.map(t => ({
      _id: t._id,
      name: t.name,
      phone: t.phone,
      subject: t.subject,
      email: t.userId?.email
    }))
  );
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

router.post("/set-result", auth, role("admin"), async (req, res) => {
  const { enrollmentId, result } = req.body;

  const enrollment = await Enrollment.findById(enrollmentId);
  if (!enrollment) return res.status(404).json({ msg: "Enrollment not found" });

  enrollment.result = result;
  await enrollment.save();

  res.json({ msg: "Result updated", enrollment });
});

router.post("/promote", auth, role("admin"), async (req, res) => {
  const oldYear = await AcademicYear.findOne({ isActive: false });
  const newYear = await AcademicYear.findOne({ isActive: true });

  if (!newYear) return res.status(400).json({ msg: "Create new academic year first" });

  const activeEnrollments = await Enrollment.find({ status: "active" })
    .populate("classRoomId");

  let promoted = [];

  for (let e of activeEnrollments) {
    // Mark old enrollment completed
    e.status = "completed";
    await e.save();

    if (e.result === "drop") continue;

    // Find new class grade
    let newGrade =
      e.result === "pass"
        ? e.classRoomId.grade + 1
        : e.classRoomId.grade; // fail stays same

    // Find new classroom in new year
    const newClass = await ClassRoom.findOne({
      grade: newGrade,
      section: e.classRoomId.section,
      academicYearId: newYear._id
    });

    if (!newClass) continue; // skip if class not created yet

    const newEnrollment = await Enrollment.create({
      studentId: e.studentId,
      classRoomId: newClass._id,
      rollNo: e.rollNo,
      status: "active"
    });

    promoted.push(newEnrollment);
  }

  res.json({ msg: "Promotion completed", promotedCount: promoted.length });
});


router.get("/active-enrollments", auth, role("admin"), async (req, res) => {
  const enrollments = await Enrollment.find({ status: "active" })
    .populate("studentId")
    .populate("classRoomId");

  res.json(enrollments);
});



router.post("/staff/bulk-attendance", auth, role("admin"), async (req, res) => {
  const { date, records } = req.body;
  // records = [{ staffId, status }]

  for (let r of records) {
    await StaffAttendance.updateOne(
      { staffId: r.staffId, date: new Date(date) },
      { status: r.status },
      { upsert: true }
    );
  }

  res.json({ msg: "Staff attendance saved" });
});

router.get("/staff/attendance-summary", auth, role("admin"), async (req, res) => {
  const { staffId, month } = req.query;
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



router.post("/teacher/bulk-attendance", auth, role("admin"), async (req, res) => {
  const { date, records } = req.body;

  for (let r of records) {
    await TeacherAttendance.updateOne(
      { teacherId: r.teacherId, date: new Date(date) },
      { status: r.status },
      { upsert: true }
    );
  }

  res.json({ msg: "Teacher attendance saved" });
});

router.get("/teacher/attendance-summary", auth, role("admin"), async (req, res) => {
  const { teacherId, month } = req.query; // "2026-01"
  const [year, m] = month.split("-");

  const records = await TeacherAttendance.find({
    teacherId,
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