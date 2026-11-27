function notFound(req, res, _next) {
  res.status(404).json({ message: `No API route found for ${req.method} ${req.originalUrl}.` });
}

function errorHandler(error, _req, res, _next) {
  console.error(error);
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body must contain valid JSON." });
  }
  if (error.name === "ValidationError") {
    const messages = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({ message: messages.join(" ") });
  }
  if (error.name === "CastError") {
    return res.status(400).json({ message: "That listing ID is not valid." });
  }
  if (error.code === 11000) {
    return res.status(409).json({ message: "An account with that email already exists." });
  }
  return res.status(500).json({ message: "Something went wrong on the server. Please try again." });
}

module.exports = { notFound, errorHandler };
