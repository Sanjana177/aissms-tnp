import Drive from '../models/Drive.js';
import { clearSampleData, countSampleData, loadSampleData } from '../sampleData/index.js';
import AppError from '../utils/AppError.js';

let busy = false;

// Runs one change at a time, in case the button is pressed twice
async function runAlone(task) {
  if (busy) throw new AppError(409, 'The sample data is already being changed. Please wait a moment.');
  busy = true;
  try {
    return await task();
  } finally {
    busy = false;
  }
}

async function getStatus() {
  const [count, hasRealDrives] = await Promise.all([countSampleData(), Drive.exists({ isDemo: false })]);
  // Once the portal holds real drives, sample figures must not be mixed in
  return { count, loaded: Object.values(count).some((n) => n > 0), canLoad: !hasRealDrives };
}

export async function sampleDataStatus(req, res) {
  res.json(await getStatus());
}

export async function addSampleData(req, res) {
  await runAlone(async () => {
    if (!(await getStatus()).canLoad) {
      throw new AppError(409, 'This portal already has real placement drives, so sample data cannot be added.');
    }
    await loadSampleData({ author: req.user._id });
  });
  res.status(201).json(await getStatus());
}

export async function removeSampleData(req, res) {
  await runAlone(clearSampleData);
  res.json(await getStatus());
}
