export function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: "API endpoint not found"
  });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const allowedStatuses = [400, 401, 403, 404, 409, 429];

  const status = allowedStatuses.includes(error.status)
    ? error.status
    : 500;

  if (status === 500) {
    console.error(error.name || "Internal error");
  }

  res.status(status).json({
    success: false,
    message: status === 500
      ? "Internal server error"
      : error.message
  });
}
