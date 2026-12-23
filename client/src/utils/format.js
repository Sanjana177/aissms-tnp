const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const dateTimeFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit',
});

export const formatDate = (value) => (value ? dateFormat.format(new Date(value)) : 'Not announced');
export const formatDateTime = (value) => (value ? dateTimeFormat.format(new Date(value)) : 'Not announced');
// \u00a0 is a space that never breaks onto a new line
export const formatPackage = (lpa) => (lpa ? `₹${lpa}\u00a0LPA` : 'None yet');
export const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

// "Closes today", "Closes in 5 days"
export function timeLeft(deadline) {
  const startOfDay = (date) => new Date(date).setHours(0, 0, 0, 0);
  const days = Math.round((startOfDay(deadline) - startOfDay(new Date())) / 86400000);
  if (new Date(deadline) <= new Date()) return 'Closed';
  if (days === 0) return 'Closes today';
  if (days === 1) return 'Closes tomorrow';
  return `Closes in ${days} days`;
}

// Date to the text that <input type="datetime-local"> expects, in local time
export function toDateTimeInput(value) {
  if (!value) return '';
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

// The label shown for a drive, which also closes when its deadline passes
export function driveState(drive) {
  if (drive.status === 'Closed') return 'Closed';
  return drive.acceptingApplications ? 'Open' : 'Deadline passed';
}
