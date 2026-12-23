import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { createFirstAdmin } from './config/firstAdmin.js';

try {
  await connectDB();
} catch (error) {
  console.error(`Could not connect to MongoDB: ${error.message}`);
  console.error('Check that MongoDB is running and that MONGO_URI in server/.env is correct.');
  process.exit(1);
}

await createFirstAdmin();

app.listen(env.port, (error) => {
  if (error) {
    console.error(`Could not start the server: ${error.message}`);
    process.exit(1);
  }
  console.log(`API running at http://localhost:${env.port}/api`);
});
