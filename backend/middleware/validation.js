export const validateGenerateInput = (req, res, next) => {
  const errors = [];
  const required = ['driverName', 'supervisorName', 'tripDate', 'vehicleNumber', 'route', 'deliveryStatus'];

  for (const field of required) {
    if (!req.body[field] || typeof req.body[field] !== 'string' || req.body[field].trim() === '') {
      errors.push(`Field '${field}' is required and must be a non-empty string.`);
    }
  }

  // Validate tripDate format (YYYY-MM-DD)
  if (req.body.tripDate && !/^\d{4}-\d{2}-\d{2}$/.test(req.body.tripDate)) {
    errors.push("Field 'tripDate' must be in YYYY-MM-DD format.");
  }

  // Validate character limits
  const maxLengths = {
    driverName: 100,
    supervisorName: 100,
    vehicleNumber: 50,
    route: 150,
    deliveryStatus: 50,
    tripIssues: 1000,
    delays: 1000,
    deliveryNotes: 2000,
    additionalComments: 1000
  };

  for (const [key, limit] of Object.entries(maxLengths)) {
    if (req.body[key] && req.body[key].length > limit) {
      errors.push(`Field '${key}' exceeds the maximum allowed length of ${limit} characters.`);
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation Error', details: errors });
  }

  next();
};

export const validateFeedbackInput = (req, res, next) => {
  const errors = [];
  const { generationId, rating, comment } = req.body;

  if (!generationId || typeof generationId !== 'string' || generationId.trim() === '') {
    errors.push("Field 'generationId' is required and must be a non-empty string.");
  }

  if (rating === undefined || typeof rating !== 'number' || rating < 1 || rating > 5) {
    errors.push("Field 'rating' is required and must be an integer between 1 and 5.");
  }

  if (comment && typeof comment === 'string' && comment.length > 2000) {
    errors.push("Field 'comment' exceeds the maximum allowed length of 2000 characters.");
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation Error', details: errors });
  }

  next();
};

export const validateTemplateInput = (req, res, next) => {
  const errors = [];
  const { title, content } = req.body;

  if (!title || typeof title !== 'string' || title.trim() === '') {
    errors.push("Field 'title' is required and must be a non-empty string.");
  }

  if (!content || typeof content !== 'object') {
    errors.push("Field 'content' is required and must be a valid preset form object.");
  } else {
    const requiredPresetFields = ['driverName', 'supervisorName', 'tripDate', 'vehicleNumber', 'route', 'deliveryStatus'];
    for (const field of requiredPresetFields) {
      if (!content[field] || typeof content[field] !== 'string' || content[field].trim() === '') {
        errors.push(`Preset field 'content.${field}' is required and must be a non-empty string.`);
      }
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation Error', details: errors });
  }

  next();
};
