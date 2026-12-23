// An error with an HTTP status and a message that is safe to show to the user.
export default class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
