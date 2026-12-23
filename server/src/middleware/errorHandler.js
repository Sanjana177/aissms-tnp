import AppError from '../utils/AppError.js';

export function notFound(req, res, next) {
  next(new AppError(404, 'This address does not exist on the server.'));
}

const DUPLICATE_MESSAGES = {
  email: 'An account with this email already exists.',
  'profile.prn': 'An account with this PRN already exists.',
  name: 'A company with this name already exists.',
  student: 'You have already applied for this drive.',
};

// Express needs all four arguments to treat this as an error handler.
// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, next) {
  // MongoDB refused a duplicate value in a unique index
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0];
    return res.status(409).json({ message: DUPLICATE_MESSAGES[field] || 'This record already exists.' });
  }

  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: 'Some of the details are not valid.' });
  }

  // Our own errors, and errors from Express such as malformed JSON
  const status = error.status || 500;
  if (status >= 500) {
    console.error(error);
    return res.status(500).json({ message: 'Something went wrong on the server. Please try again.' });
  }

  const message = error instanceof AppError ? error.message : 'The request could not be read.';
  return res.status(status).json({ message, ...(error.errors && { errors: error.errors }) });
}
