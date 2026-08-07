export function errorHandler(error, _req, res, _next) {
  if (error?.name === "ZodError") {
    return res.status(422).json({
      message: "Validation failed",
      errors: error.errors.map((item) => ({ path: item.path.join("."), message: item.message })),
    });
  }

  const status = error.status || 500;
  const message = error.message || "Internal server error";

  return res.status(status).json({ message });
}

export function notFoundHandler(_req, res) {
  return res.status(404).json({ message: "Route not found" });
}
