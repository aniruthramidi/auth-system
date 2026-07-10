import ApiError from '../utils/ApiError.js';

const validate = (schema) => (req, res, next) => {
  const validSchema = {};
  const keys = ['body', 'query', 'params'];
  
  keys.forEach((key) => {
    if (schema[key]) {
      validSchema[key] = schema[key];
    }
  });

  const objectToValidate = {};
  keys.forEach((key) => {
    if (schema[key]) {
      objectToValidate[key] = req[key];
    }
  });

  const validationErrors = {};
  let hasErrors = false;

  keys.forEach((key) => {
    if (validSchema[key]) {
      const parsed = validSchema[key].safeParse(objectToValidate[key]);
      if (!parsed.success) {
        hasErrors = true;
        validationErrors[key] = parsed.error.format();
      } else {
        req[key] = parsed.data;
      }
    }
  });

  if (hasErrors) {
    const errorDetails = [];
    Object.entries(validationErrors).forEach(([reqPart, errors]) => {
      Object.entries(errors).forEach(([field, details]) => {
        if (field !== '_errors' && details._errors) {
          errorDetails.push(`[${reqPart}.${field}]: ${details._errors.join(', ')}`);
        }
      });
    });

    const errorMessage = errorDetails.join('; ') || 'Request validation failed';
    return next(new ApiError(400, errorMessage, true));
  }

  return next();
};

export default validate;
