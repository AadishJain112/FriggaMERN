export function notFound(req, res, next) {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
}

export function errorHandler(error, req, res, next) {
  let status = error.status || 500;
  let message = error.message || "Internal server error";

  if (error.name === "CastError") {
    status = 404;
    message = "Resource not found";
  }

  if (error.name === "ValidationError") {
    status = 400;
    message = Object.values(error.errors)
      .map((item) => item.message)
      .join(", ");
  }

  res.status(status).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" ? { stack: error.stack } : {})
  });
}
