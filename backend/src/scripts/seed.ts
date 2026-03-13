import mongoose from 'mongoose';
import { faker } from '@faker-js/faker';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

import dns from "dns"

dns.setServers(["1.1.1.1", "8.8.8.8"])

// Models
import User from '../models/User.model';
import Student from '../models/Student.model';
import Teacher from '../models/Teacher.model';
import Notice from '../models/Notice.model';
import Event from '../models/Event.model';
import Settings from '../models/Settings.model';
import GalleryImage from '../models/Gallery.model';
import LibraryItem from '../models/LibraryItem.model';
import FeePayment from '../models/FeePayment.model';
import Attendance from '../models/Attendance.model';
import Admission from '../models/Admission.model';
import Result from '../models/Result.model';

// Utils
import { calculateCompleteResult } from '../utils/grading';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/school_management';

const CLASSES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
const SECTIONS = ['A', 'B', 'C'];
const STREAMS = ['General', 'Technical'];

const SURNAMES = ['Chaudhary', 'Joshi', 'Bist', 'Bhatt', 'Saud', 'Sunar', 'Bam', 'Rawat', 'Shahi', 'Karki', 'Thapa', 'Magar', 'Rai', 'Gurung', 'Limbu', 'Tamang', 'Pariyar', 'BK', 'Nepali', 'Mahara', 'Kandel', 'Panday', 'Regmi'];
const MALE_FIRST_NAMES = ['Rajesh', 'Sunil', 'Dipendra', 'Ramesh', 'Prakash', 'Sagar', 'Manoj', 'Bijay', 'Arjun', 'Krishna', 'Ram', 'Shyam', 'Hari', 'Gopal', 'Nabin', 'Sandeep', 'Anish', 'Bikash', 'Roshan', 'Suraj'];
const FEMALE_FIRST_NAMES = ['Sunita', 'Gita', 'Sita', 'Laxmi', 'Bimala', 'Nirmala', 'Kamala', 'Shanti', 'Deepa', 'Anju', 'Manju', 'Sarita', 'Sabita', 'Puja', 'Rupa', 'Sangeeta', 'Bindu', 'Maya', 'Preeti', 'Shristi'];

const TEACHER_DATA = [
  { name: 'Mrs. Chandrika Joshi', designation: 'Principal' as const, qualification: 'M.Ed', department: 'Administration' },
  { name: 'Mr. Dhan Raj Joshi', designation: 'Vice Principal' as const, qualification: 'M.Ed', department: 'Administration' },
  { name: 'Mr. Chakra Shahi', designation: 'Senior Teacher' as const, qualification: 'M.A/B.Ed', department: 'Social Studies' },
  { name: 'Er. Dipak Bishwakarma', designation: 'Senior Teacher' as const, qualification: 'B.E Computer / Msc. CSIT', department: 'Computer Science' },
  { name: 'Er. Dharm Bdr. Bist', designation: 'Teacher' as const, qualification: 'B.E Computer', department: 'Computer Science' },
  { name: 'Er. Tilak Chaudhary', designation: 'Teacher' as const, qualification: 'B.E Computer', department: 'Computer Science' },
  { name: 'Er. Naresh Bhatta', designation: 'Teacher' as const, qualification: 'B.E Computer', department: 'Computer Science' },
  { name: 'Er. Shyam Raj Bhatta', designation: 'Teacher' as const, qualification: 'B.E Electronics & Com.', department: 'Computer Science' },
  { name: 'Mr. Komal Krishna Rawat', designation: 'Teacher' as const, qualification: 'Bsc. CSIT/M.Ed', department: 'Computer Science' },
  { name: 'Mr. Navraj Panday', designation: 'Teacher' as const, qualification: 'M.Sc (Chemistry)', department: 'Science' },
  { name: 'Mr. Dipendra Kandel', designation: 'Teacher' as const, qualification: 'M.B.S.', department: 'Mathematics' },
  { name: 'Mr. Puskar Sunar', designation: 'Teacher' as const, qualification: 'M.B.S.', department: 'Mathematics' },
  { name: 'Mr. Krishna Prasad Regmi', designation: 'Teacher' as const, qualification: 'M.Ed', department: 'English' },
  { name: 'Mr. Amar Rawal', designation: 'Teacher' as const, qualification: 'B.Ed', department: 'Nepali' },
  { name: 'Mr. Sena Bdr. Chaudhary', designation: 'Teacher' as const, qualification: 'M.Ed', department: 'Social Studies' },
  { name: 'Mr. Shiv Raj Joshi', designation: 'Teacher' as const, qualification: 'M.Ed', department: 'English' },
  { name: 'Mr. Jeevan Bhul', designation: 'Teacher' as const, qualification: 'B.Sc', department: 'Science' },
  { name: 'Mr. Shiv Chaudhary', designation: 'Teacher' as const, qualification: 'M.A', department: 'Nepali' },
  { name: 'Mr. Rajaram Chaudhary', designation: 'Teacher' as const, qualification: 'B.Ed', department: 'Social Studies' },
  { name: 'Mrs. Nima Chaudhary', designation: 'Assistant Teacher' as const, qualification: 'I.A', department: 'English' },
  { name: 'Mrs. Nirmala Bam', designation: 'Assistant Teacher' as const, qualification: 'SLC', department: 'Nepali' },
  { name: 'Mrs. Sureshi Chaudhary', designation: 'Assistant Teacher' as const, qualification: 'I.A', department: 'English' },
  { name: 'Mrs. Laxmi Sunar', designation: 'Assistant Teacher' as const, qualification: 'SLC', department: 'Nepali' },
  { name: 'Mr. Prakash Saud', designation: 'Teacher' as const, qualification: 'I.Com', department: 'Administration' },
  { name: 'Mr. Shiv Sagar Sunar', designation: 'Assistant Teacher' as const, qualification: 'I.Com', department: 'Science' },
];

function getRandomName() {
  const isMale = Math.random() > 0.3;
  const firstName = isMale ? faker.helpers.arrayElement(MALE_FIRST_NAMES) : faker.helpers.arrayElement(FEMALE_FIRST_NAMES);
  const surname = faker.helpers.arrayElement(SURNAMES);
  return `${firstName} ${surname}`;
}

async function seedData() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI, { family: 4 });
    console.log('Connected successfully.');

    // Clean up existing data
    console.log('Cleaning up existing data...');
    await Promise.all([
      User.deleteMany({ role: { $ne: 'admin' } }),
      Student.deleteMany({}),
      Teacher.deleteMany({}),
      Notice.deleteMany({}),
      Event.deleteMany({}),
      Settings.deleteMany({}),
      GalleryImage.deleteMany({}),
      LibraryItem.deleteMany({}),
      FeePayment.deleteMany({}),
      Attendance.deleteMany({}),
      Admission.deleteMany({}),
      Result.deleteMany({}),
    ]);
    console.log('Cleanup complete.');

    // 0. Seed Admin User
    console.log('Seeding Admin User...');
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@sms.edu.np';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
    const adminName = process.env.ADMIN_NAME || 'System Administrator';

    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        email: adminEmail,
        password: adminPassword,
        name: adminName,
        role: 'admin',
        isActive: true,
      });
      console.log(`Admin user created: ${adminEmail}`);
    }

    // 1. Seed Settings
    console.log('Seeding Settings...');
    await Settings.create({
      admissionsOpen: true,
      academicYear: '2081/82',
      admissionStartDate: new Date('2081-01-01'),
      admissionEndDate: new Date('2081-04-30'),
      admissionMessage: 'Welcome to Mahunyal Secondary School. Admissions for the new academic year 2081/82 are now open.',
    });

    // 2. Seed Teachers
    console.log('Seeding Teachers...');
    const hashedTeacherPassword = await bcrypt.hash('teacher123', 12);
    const teachers = [];
    for (let i = 0; i < TEACHER_DATA.length; i++) {
      const data = TEACHER_DATA[i];
      const employeeId = `TEA${String(i + 1).padStart(3, '0')}`;
      const email = `${data.name.toLowerCase().replace(/[^a-z]/g, '')}@mahunyal.edu.np`;

      const teacher = await Teacher.create({
        employeeId,
        name: data.name,
        email,
        phone: faker.helpers.fromRegExp(/98[0-9]{8}/),
        address: 'Punarwas, Kanchanpur, Sudurpaschim, Nepal',
        department: data.department,
        designation: data.designation,
        qualification: data.qualification,
        experience: `${faker.number.int({ min: 2, max: 20 })} years`,
        dateOfJoining: faker.date.past({ years: 10 }),
        subjects: [data.department],
        classes: faker.helpers.arrayElements(CLASSES, 3),
        status: 'active',
        salary: faker.number.int({ min: 25000, max: 65000 }),
      });

      await User.create({
        email,
        password: hashedTeacherPassword,
        name: data.name,
        role: 'teacher',
        teacherId: employeeId,
      });

      teachers.push(teacher);
    }
    console.log(`Seeded ${teachers.length} teachers.`);

    // 3. Seed Students
    console.log('Seeding 1000 Students...');
    const hashedStudentPassword = await bcrypt.hash('student123', 12);

    const students = [];
    let studentCounter = 1;

    for (const className of CLASSES) {
      for (const section of SECTIONS) {
        // Higher classes have streams
        const streamsForClass = ['9', '10', '11', '12'].includes(className) ? STREAMS : [null];

        for (const stream of streamsForClass) {
          // approx 27-28 students per class/section/stream to reach 1000
          // 12 classes * 3 sections = 36 groups. 1000 / 36 approx 27.
          // For 9-12, groups are doubled (General/Technical), so 8 * 3 + 4 * 3 * 2 = 24 + 24 = 48 groups.
          // 1000 / 48 approx 20.
          const studentsPerGroup = 20 + Math.floor(Math.random() * 5);

          for (let roll = 1; roll <= studentsPerGroup; roll++) {
            if (studentCounter > 1000) break;

            const studentId = `STU${String(studentCounter).padStart(4, '0')}`;
            const name = getRandomName();
            const email = `${studentId.toLowerCase()}@mahunyal.edu.np`;

            students.push({
              studentId,
              name,
              email,
              class: className,
              section,
              stream: stream as any,
              rollNumber: roll,
              phone: faker.helpers.fromRegExp(/98[0-9]{8}/),
              address: 'Punarwas, Kanchanpur',
              guardianName: getRandomName(),
              guardianPhone: faker.helpers.fromRegExp(/98[0-9]{8}/),
              dateOfBirth: faker.date.birthdate({ min: 5, max: 18, mode: 'age' }),
              enrollmentDate: faker.date.past({ years: 4 }),
              status: 'active',
            });
            studentCounter++;
          }
        }
      }
    }

    // Insert in batches of 100
    for (let i = 0; i < students.length; i += 100) {
      const batch = students.slice(i, i + 100);
      const insertedStudents = await Student.insertMany(batch);

      const userBatch = insertedStudents.map(s => ({
        email: s.email,
        password: hashedStudentPassword,
        name: s.name,
        role: 'student',
        studentId: s.studentId,
        isActive: true,
      }));
      await User.insertMany(userBatch);
      process.stdout.write('.');
    }
    console.log(`\nSeeded ${students.length} students.`);

    // 4. Seed Admissions
    console.log('Seeding Admissions...');
    const admissionsData = Array.from({ length: 25 }).map(() => ({
      applicantName: getRandomName(),
      dateOfBirth: faker.date.birthdate({ min: 4, max: 16, mode: 'age' }),
      gender: faker.helpers.arrayElement(['male', 'female']),
      email: faker.internet.email(),
      phone: faker.helpers.fromRegExp(/98[0-9]{8}/),
      permanentAddress: 'Punarwas, Kanchanpur',
      city: 'Punarwas',
      district: 'Kanchanpur',
      province: 'Sudurpaschim',
      guardianName: getRandomName(),
      guardianPhone: faker.helpers.fromRegExp(/98[0-9]{8}/),
      guardianRelation: faker.helpers.arrayElement(['father', 'mother']),
      guardianOccupation: faker.person.jobTitle(),
      applyingForClass: faker.helpers.arrayElement(CLASSES),
      status: 'pending',
    }));
    await Admission.insertMany(admissionsData);

    // 5. Seed Attendance (Last 7 days)
    console.log('Seeding Attendance (7 days)...');
    const allStudents = await Student.find();
    for (let day = 0; day < 7; day++) {
      const date = new Date();
      date.setDate(date.getDate() - day);
      // Skip Saturdays (approximate weekend)
      if (date.getDay() === 6) continue;

      const attendanceBatch = allStudents.map(student => ({
        studentId: student.studentId,
        studentName: student.name,
        class: student.class,
        section: student.section,
        stream: student.stream,
        date: new Date(date),
        status: Math.random() > 0.1 ? 'present' : (Math.random() > 0.5 ? 'absent' : 'late'),
        markedBy: 'System Admin'
      }));

      // Batch insert for performance
      for (let i = 0; i < attendanceBatch.length; i += 200) {
        await Attendance.insertMany(attendanceBatch.slice(i, i + 200));
      }
      process.stdout.write('.');
    }
    console.log('\nAttendance seeded.');

    // 6. Seed Fee Payments
    console.log('Seeding Fee Payments...');
    const feeBatch = allStudents.map(student => {
      const amount = faker.number.int({ min: 1500, max: 4000 });
      return {
        studentId: student.studentId,
        studentName: student.name,
        class: student.class,
        section: student.section,
        feeType: 'Monthly Tuition Fee',
        amount,
        dueAmount: amount,
        dueDate: new Date(),
        month: 'Chaitra',
        year: '2081',
        status: Math.random() > 0.3 ? 'paid' : 'pending',
        paymentDate: Math.random() > 0.3 ? new Date() : undefined,
        transactionId: faker.string.alphanumeric(10).toUpperCase(),
        paymentMethod: 'cash',
      };
    });
    for (let i = 0; i < feeBatch.length; i += 200) {
      await FeePayment.insertMany(feeBatch.slice(i, i + 200));
    }

    // 7. Seed Results (First Term)
    console.log('Seeding Results...');
    const subjectsList = ['English', 'Nepali', 'Mathematics', 'Science', 'Social Studies', 'Health & PE', 'Computer'];

    const resultsBatch = [];
    for (const student of allStudents.slice(0, 500)) { // 500 students to save time, still "proper" amount
      const marks = subjectsList.map(name => ({
        name,
        fullMarks: 100,
        passMarks: 35,
        obtainedMarks: faker.number.int({ min: 30, max: 95 }),
      }));

      const calc = calculateCompleteResult(marks);

      resultsBatch.push({
        studentId: student.studentId,
        studentName: student.name,
        class: student.class,
        section: student.section,
        stream: student.stream,
        rollNumber: student.rollNumber.toString(),
        examType: 'First Term',
        academicYear: '2081/82',
        subjects: calc.subjects,
        totalMarks: calc.totalMarks,
        obtainedMarks: calc.totalObtainedMarks,
        percentage: calc.overallPercentage,
        gpa: calc.gpa,
        overallGrade: calc.overallGrade,
        overallGradePoint: calc.overallGradePoint,
        passed: calc.passed,
        failedSubjects: calc.failedSubjects,
        remarks: calc.remarks,
        isPublished: true,
        publishedAt: new Date(),
        publishedBy: 'Mrs. Chandrika Joshi',
      });

      if (resultsBatch.length === 100) {
        await Result.insertMany(resultsBatch);
        resultsBatch.length = 0;
        process.stdout.write('.');
      }
    }
    if (resultsBatch.length > 0) await Result.insertMany(resultsBatch);
    console.log('\nResults seeded.');

    // 8. Notices, Events, Gallery, Library
    console.log('Seeding other assets...');
    await Notice.insertMany([
      { title: 'New Academic Session 2082', content: 'Classes for the new session start from Baisakh 2, 2082.', priority: 'urgent', createdBy: 'Principal' },
      { title: 'Holi Festival Celebration', content: 'School will remain closed on the occasion of Holi.', priority: 'general', createdBy: 'Admin' },
    ]);

    await Event.insertMany([
      { title: 'Parent Teacher Meeting', description: 'Discussion on first term performance.', date: new Date(), time: '11:00 AM', location: 'Hall A', type: 'academic' },
      { title: 'Annual Sports Day', description: 'Inter-house competitions.', date: new Date(Date.now() + 86400000 * 5), time: '9:00 AM', location: 'Playground', type: 'sports' },
    ]);

    await GalleryImage.insertMany([
      { title: 'Main Gate', category: 'campus', url: 'https://res.cloudinary.com/demo/image/upload/v1611000000/sample.jpg', date: new Date(), type: 'image' },
      { title: 'Prize Distribution', category: 'events', url: 'https://res.cloudinary.com/demo/image/upload/v1611000000/sample.jpg', date: new Date(), type: 'image' },
    ]);

    await LibraryItem.insertMany([
      { title: 'Muna Madan', author: 'Laxmi Prasad Devkota', subject: 'Nepali', class: '9', type: 'book', fileUrl: 'https://example.com/file.pdf', fileSize: '2MB', uploadedBy: 'Admin' },
      { title: 'Optics and Light', author: 'Dr. S. Sharma', subject: 'Science', class: '10', type: 'notes', fileUrl: 'https://example.com/file.pdf', fileSize: '5MB', uploadedBy: 'Admin' },
    ]);

    console.log('Seeding complete! Full production-level database is ready.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedData();
