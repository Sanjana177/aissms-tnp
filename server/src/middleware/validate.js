import { matchedData, validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

// Runs a list of rules, then puts only the checked fields in req.valid.
// Controllers save req.valid, so extra fields such as "role" are ignored.
export function validate(rules) {
  return [
    ...rules,
    (req, res, next) => {
      const result = validationResult(req);
      if (!result.isEmpty()) {
        const error = new AppError(400, 'Please correct the highlighted fields.');
        error.errors = Object.fromEntries(result.array({ onlyFirstError: true }).map((e) => [e.path, e.msg]));
        throw error;
      }
      // Keep emptied optional fields (so a value can be cleared) but not absent ones
      const data = matchedData(req, { locations: ['body'], includeOptionals: true });
      req.valid = Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined));
      next();
    },
  ];
}
