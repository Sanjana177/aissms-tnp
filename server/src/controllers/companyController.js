import Company from '../models/Company.js';
import Drive from '../models/Drive.js';
import AppError from '../utils/AppError.js';
import { searchRegex, textParam } from '../utils/query.js';

export async function listCompanies(req, res) {
  const search = textParam(req.query.search);
  const filter = {};
  if (search) {
    const regex = searchRegex(search);
    filter.$or = [{ name: regex }, { industry: regex }, { location: regex }];
  }

  const [companies, counts] = await Promise.all([
    Company.find(filter).sort({ name: 1 }).lean(),
    Drive.aggregate([{ $group: { _id: '$company', count: { $sum: 1 } } }]),
  ]);
  const driveCount = Object.fromEntries(counts.map((row) => [row._id, row.count]));

  res.json({ items: companies.map((company) => ({ ...company, driveCount: driveCount[company._id] || 0 })) });
}

export async function createCompany(req, res) {
  res.status(201).json({ company: await Company.create(req.valid) });
}

export async function updateCompany(req, res) {
  const company = await Company.findByIdAndUpdate(req.params.id, req.valid, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!company) throw new AppError(404, 'Company not found.');
  res.json({ company });
}

export async function deleteCompany(req, res) {
  const company = await Company.findById(req.params.id);
  if (!company) throw new AppError(404, 'Company not found.');

  // Deleting it would break the drives and placement records that point to it
  if (await Drive.exists({ company: company._id })) {
    throw new AppError(409, `${company.name} has placement drives. Delete those drives first.`);
  }
  await company.deleteOne();
  res.json({ message: 'Company deleted.' });
}
