// Compares a student's profile with a drive's criteria.
// Returns { eligible, reasons }, where reasons says what is not met.
export function checkEligibility(profile, criteria) {
  const reasons = [];

  if (profile.cgpa === null || profile.cgpa === undefined) {
    reasons.push('Add your CGPA to your profile');
  } else if (profile.cgpa < criteria.minCgpa) {
    reasons.push(`CGPA ${criteria.minCgpa} or above is required, yours is ${profile.cgpa}`);
  }

  if (profile.activeBacklogs > criteria.maxBacklogs) {
    reasons.push(
      criteria.maxBacklogs === 0
        ? `No active backlogs are allowed, you have ${profile.activeBacklogs}`
        : `At most ${criteria.maxBacklogs} active backlogs are allowed, you have ${profile.activeBacklogs}`
    );
  }

  if (!criteria.departments.includes(profile.department)) {
    reasons.push(`Not open to ${profile.department}`);
  }

  if (!criteria.graduationYears.includes(profile.graduationYear)) {
    reasons.push(`Open to the ${criteria.graduationYears.join(', ')} batch, yours is ${profile.graduationYear}`);
  }

  return { eligible: reasons.length === 0, reasons };
}
