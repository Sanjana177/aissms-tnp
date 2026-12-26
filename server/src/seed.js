// Fills MongoDB with sample data and the three demo logins.
//   npm run seed         remove old sample data, then add it again
//   npm run seed:clear   only remove the sample data
//
// Only records with isDemo: true are removed, so data that you enter yourself is safe.
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { clearSampleData, loadSampleData } from './sampleData/index.js';

const DEMO_PASSWORD = 'Demo@123';
const clearOnly = process.argv.includes('--clear');

try {
  if (env.isProduction && !clearOnly) {
    throw new Error('The demo password is public, so demo logins cannot be added in production. Use the Sample data panel on the Admin overview page.');
  }
  await connectDB();

  if (clearOnly) {
    await clearSampleData();
    console.log('Sample data removed.');
  } else {
    const count = await loadSampleData({ demoPassword: DEMO_PASSWORD });
    console.log('Sample data added:', count);
    console.log(`\nDemo logins (password ${DEMO_PASSWORD}):`);
    console.log('  Admin    admin@aissms.demo\n  TPO      tpo@aissms.demo\n  Student  student@aissms.demo');
  }
} catch (error) {
  console.error(`Seeding failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
