const { query, param, validationResult } = require('express-validator');
const { CATEGORIES } = require('../services/taxonomy');

const SORT_VALUES = ['score', 'recent', 'discussion', 'strategic'];

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'BAD_REQUEST',
      message: 'Validation failed',
      statusCode: 400,
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

const validateArticleList = [
  query('q')
    .optional()
    .trim()
    .isLength({ max: 200 }).withMessage('Search must be at most 200 characters'),
  query('category')
    .optional()
    .isIn(CATEGORIES).withMessage('Unknown category'),
  query('source')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 }).withMessage('Source must be 1-200 characters'),
  query('sortBy')
    .optional()
    .isIn(SORT_VALUES).withMessage('sortBy must be score, recent, discussion, or strategic'),
  query('action')
    .optional()
    .isIn(['Ignore', 'Monitor', 'Discuss', 'Investigate', 'Pilot', 'Strategic Priority']).withMessage('Unknown recommended action'),
  query('minScore')
    .optional()
    .isInt({ min: 0, max: 100 }).withMessage('minScore must be 0-100')
    .toInt(),
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('page must be a positive integer')
    .toInt(),
  query('pageSize')
    .optional()
    .isInt({ min: 1, max: 50 }).withMessage('pageSize must be 1-50')
    .toInt(),
  query('windowDays')
    .optional()
    .isInt({ min: 1, max: 90 }).withMessage('windowDays must be 1-90')
    .toInt(),
  handleValidationErrors
];

const validateId = [
  param('id')
    .isInt({ min: 1 }).withMessage('ID must be a positive integer'),
  handleValidationErrors
];

module.exports = {
  handleValidationErrors,
  validateArticleList,
  validateId
};
