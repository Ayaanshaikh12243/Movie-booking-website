// Helper functions that return consistent JSON responses with a standard shape.
// Use success() for simple responses and paginated() when the result includes pages.
const success = (res, data = null, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

// Sends a paginated JSON response including total items, page, limit, and total pages.
const paginated = (res, data, total, page, limit, message = 'Success') => {
  return res.status(200).json({
    success: true,
    message,
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
};

module.exports = { success, paginated };
