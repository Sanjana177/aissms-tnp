// Turns user text into a safe, case-insensitive "contains" search.
export function searchRegex(text) {
  return new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
}

export function getPaging(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
  return { page, limit, skip: (page - 1) * limit };
}

// Query values can arrive as arrays (?a=1&a=2). Only plain text is accepted.
export function textParam(value) {
  return typeof value === 'string' ? value.trim() : '';
}
