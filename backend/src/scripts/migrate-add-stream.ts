import mongoose from 'mongoose';
import Student from '../models/Student.model';
import config from '../config';

/**
 * Migration Script: Add Stream Field to Existing Students
 * 
 * This script adds the 'stream' field to all existing student records.
 * - For classes 9-12: Sets stream to 'General' by default
 * - For classes 1-8: Stream remains undefined (not applicable)
 */

async function migrateAddStream() {
  try {
    console.log('🔄 Starting stream migration...\n');
    
    // Connect to database
    console.log('Connecting to database...');
    await mongoose.connect(config.mongodb.uri);
    console.log('✅ Connected to database\n');

    // Get all students
    const allStudents = await Student.find({});
    console.log(`Found ${allStudents.length} total students\n`);

    // Count students by class
    const higherClasses = allStudents.filter(s => 
      ['9', '10', '11', '12'].includes(s.class)
    );
    const lowerClasses = allStudents.filter(s => 
      !['9', '10', '11', '12'].includes(s.class)
    );

    console.log(`Classes 9-12: ${higherClasses.length} students`);
    console.log(`Classes 1-8: ${lowerClasses.length} students\n`);

    // Update students in classes 9-12 without stream
    const studentsNeedingStream = higherClasses.filter(s => !s.stream);
    
    if (studentsNeedingStream.length > 0) {
      console.log(`📝 Updating ${studentsNeedingStream.length} students in classes 9-12...\n`);
      
      const result = await Student.updateMany(
        { 
          class: { $in: ['9', '10', '11', '12'] },
          $or: [
            { stream: { $exists: false } },
            { stream: null }
          ]
        },
        { 
          $set: { stream: 'General' }
        }
      );

      console.log(`✅ Updated ${result.modifiedCount} students`);
      console.log(`   - Set stream to 'General' for classes 9-12\n`);
    } else {
      console.log('✅ All students in classes 9-12 already have stream set\n');
    }

    // Verify the migration
    console.log('🔍 Verifying migration...\n');
    
    const studentsWithStream = await Student.find({ 
      class: { $in: ['9', '10', '11', '12'] },
      stream: { $exists: true }
    });

    const studentsWithoutStream = await Student.find({ 
      class: { $in: ['9', '10', '11', '12'] },
      $or: [
        { stream: { $exists: false } },
        { stream: null }
      ]
    });

    console.log('Verification Results:');
    console.log(`  ✅ Classes 9-12 with stream: ${studentsWithStream.length}`);
    console.log(`  ❌ Classes 9-12 without stream: ${studentsWithoutStream.length}`);
    
    if (studentsWithoutStream.length > 0) {
      console.log('\n⚠️  Warning: Some students in classes 9-12 still don\'t have stream!');
      studentsWithoutStream.forEach(s => {
        console.log(`    - ${s.name} (Class ${s.class}, ID: ${s.studentId})`);
      });
    }

    // Show stream distribution
    console.log('\n📊 Stream Distribution (Classes 9-12):');
    const streamCounts = await Student.aggregate([
      { $match: { class: { $in: ['9', '10', '11', '12'] } } },
      { $group: { _id: '$stream', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    streamCounts.forEach(item => {
      console.log(`  ${item._id || 'No Stream'}: ${item.count} students`);
    });

    // Show class-wise breakdown
    console.log('\n📚 Class-wise Breakdown:');
    const classCounts = await Student.aggregate([
      { $match: { class: { $in: ['9', '10', '11', '12'] } } },
      { $group: { 
        _id: { class: '$class', stream: '$stream' }, 
        count: { $sum: 1 } 
      }},
      { $sort: { '_id.class': 1, '_id.stream': 1 } }
    ]);

    classCounts.forEach(item => {
      console.log(`  Class ${item._id.class} - ${item._id.stream || 'No Stream'}: ${item.count} students`);
    });

    console.log('\n✅ Migration completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    process.exit(1);
  }
}

// Run migration
migrateAddStream();
