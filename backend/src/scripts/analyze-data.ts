import mongoose from 'mongoose';
import Student from '../models/Student.model';
import User from '../models/User.model';
import dotenv from 'dotenv';
import dns from "dns"

dns.setServers(["1.1.1.1", "8.8.8.8"])

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/school_management';

async function analyzeData() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected successfully.');

    const totalStudents = await Student.countDocuments();
    console.log(`Total students in DB: ${totalStudents}`);

    const studentsWithoutRoll = await Student.countDocuments({ rollNumber: { $exists: false } });
    console.log(`Students without roll number: ${studentsWithoutRoll}`);

    const studentsWithZeroRoll = await Student.countDocuments({ rollNumber: 0 });
    console.log(`Students with roll number 0: ${studentsWithZeroRoll}`);

    const studentsWithoutName = await Student.countDocuments({ name: { $exists: false } });
    console.log(`Students without name: ${studentsWithoutName}`);

    const studentsWithoutEmail = await Student.countDocuments({ email: { $exists: false } });
    console.log(`Students without email: ${studentsWithoutEmail}`);

    const higherClassStudents = await Student.find({ class: { $in: ['9', '10', '11', '12'] } });
    console.log(`Students in classes 9-12: ${higherClassStudents.length}`);

    const brokenHigherClassStudents = higherClassStudents.filter(s => !s.stream);
    console.log(`Students in classes 9-12 without stream: ${brokenHigherClassStudents.length}`);

    const lowerClassStudents = await Student.find({ class: { $nin: ['9', '10', '11', '12'] } });
    const lowerClassWithStream = lowerClassStudents.filter(s => s.stream);
    console.log(`Students in classes 1-8 with a stream: ${lowerClassWithStream.length}`);

    const studentsWithoutGuardian = await Student.countDocuments({ 
      $or: [
        { guardianName: { $exists: false } },
        { guardianPhone: { $exists: false } }
      ]
    });
    console.log(`Students without guardian info: ${studentsWithoutGuardian}`);

    if (brokenHigherClassStudents.length > 0) {
      console.log('Sample broken students:', brokenHigherClassStudents.slice(0, 5).map(s => ({
        name: s.name,
        class: s.class,
        studentId: s.studentId
      })));
    }

    const studentsWithoutUser = [];
    const allStudents = await Student.find({}, { studentId: 1, email: 1 });
    for (const student of allStudents) {
      const user = await User.findOne({ studentId: student.studentId });
      if (!user) {
        studentsWithoutUser.push(student);
      }
    }
    console.log(`Students without matching user account: ${studentsWithoutUser.length}`);

    process.exit(0);
  } catch (error) {
    console.error('Error analyzing data:', error);
    process.exit(1);
  }
}

analyzeData();
