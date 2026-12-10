import type { NextFunction, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';

async function validateCreateUserAPICall(req: Request, res: Response, next: NextFunction) {
  await body('name.firstName').not().isEmpty().trim().escape().run(req);
  await body('name.lastName').not().isEmpty().trim().escape().run(req);
  await body('email', 'Invalid email')
    .exists()
    .isEmail()
    .normalizeEmail({ gmail_remove_dots: false, gmail_remove_subaddress: false })
    .run(req);

  // Finds the validation errors in this request and wraps them in an object with handy functions
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(403).json({ errors: errors.array() });
  }
  return next();
}

async function validateSigninUserAPICall(req: Request, res: Response, next: NextFunction) {
  await body('email', 'Invalid email')
    .exists()
    .isEmail()
    .normalizeEmail({ gmail_remove_dots: false, gmail_remove_subaddress: false })
    .run(req);

  // Finds the validation errors in this request and wraps them in an object with handy functions
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(403).json({ errors: errors.array() });
  }
  return next();
}

const authApiValidator = {
  validateCreateUserAPICall,
  validateSigninUserAPICall,
};

export default authApiValidator;
