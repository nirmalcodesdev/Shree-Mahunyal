import mongoose from 'mongoose';
import Student from '../models/Student.model';
import config from '../config';

async function fixStudentIndexes() {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(config.mongodb.uri);
    console.log('Connected to database');

    console.log('Dropping old userId index...');
    try {
      await Student.collection.dropIndex('userId_1');
      console.log('✓ Dropped userId_1 index');
    } catch (error: any) {
      if (error.code === 27) {
        console.log('✓ userId_1 index does not exist (already removed)');
      } else {
        console.log('Warning:', error.message);
      }
    }

    console.log('Recreating all indexes...');
    await Student.syncIndexes();
    console.log('✓ All indexes synced successfully');

    console.log('\nCurrent indexes:');
    const indexes = await Student.collection.getIndexes();
    console.log(JSON.stringify(indexes, null, 2));

    console.log('\n✅ Index fix completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error fixing indexes:', error);
    process.exit(1);
  }
}

fixStudentIndexes();
