import Application from '../models/Application.js';
import User from '../models/User.js';

const round = (value) => Math.round(value * 100) / 100;
const percent = (part, whole) => (whole === 0 ? 0 : Math.round((part / whole) * 1000) / 10);

// Every placement figure in the portal comes from here, so the public page,
// the dashboards and the reports always agree. An offer is an application
// with the status Selected. A student with two offers is one placed student.
export async function getPlacementStats(graduationYear) {
  const studentFilter = { role: 'student' };
  if (graduationYear) studentFilter['profile.graduationYear'] = graduationYear;

  const [students, selected, years] = await Promise.all([
    User.find(studentFilter).select('name profile.prn profile.department profile.graduationYear').lean(),
    Application.find({ status: 'Selected' })
      .populate({ path: 'drive', select: 'title packageLpa company', populate: { path: 'company', select: 'name' } })
      .sort({ updatedAt: -1 })
      .lean(),
    User.distinct('profile.graduationYear', { role: 'student' }),
  ]);

  const studentById = new Map(students.map((student) => [String(student._id), student]));
  const offers = selected
    .filter((offer) => offer.drive && studentById.has(String(offer.student)))
    .map((offer) => ({
      _id: offer._id,
      student: studentById.get(String(offer.student)),
      company: offer.drive.company?.name || 'Unknown company',
      role: offer.drive.title,
      packageLpa: offer.drive.packageLpa,
    }));

  const placedIds = new Set(offers.map((offer) => String(offer.student._id)));
  const packages = offers.map((offer) => offer.packageLpa);

  const departments = {};
  for (const student of students) {
    const name = student.profile.department;
    departments[name] ??= { department: name, students: 0, placed: 0 };
    departments[name].students += 1;
    if (placedIds.has(String(student._id))) departments[name].placed += 1;
  }

  const companies = {};
  for (const offer of offers) {
    companies[offer.company] ??= { company: offer.company, offers: 0, highestLpa: 0 };
    companies[offer.company].offers += 1;
    companies[offer.company].highestLpa = Math.max(companies[offer.company].highestLpa, offer.packageLpa);
  }

  return {
    summary: {
      students: students.length,
      placed: placedIds.size,
      placementRate: percent(placedIds.size, students.length),
      offers: offers.length,
      highestLpa: packages.length ? Math.max(...packages) : 0,
      averageLpa: packages.length ? round(packages.reduce((sum, value) => sum + value, 0) / packages.length) : 0,
    },
    byDepartment: Object.values(departments)
      .map((row) => ({ ...row, rate: percent(row.placed, row.students) }))
      .sort((a, b) => a.department.localeCompare(b.department)),
    byCompany: Object.values(companies).sort((a, b) => b.offers - a.offers || a.company.localeCompare(b.company)),
    offers,
    years: years.sort((a, b) => b - a),
  };
}
