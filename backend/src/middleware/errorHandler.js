export function notFoundHandler(_req, res) {
  return res.status(404).json({ detail: "Route not found" });
}

export function errorHandler(err, _req, res, _next) {
  console.error(err);
  return res.status(500).json({
    detail: "Internal server error"
  });
}
