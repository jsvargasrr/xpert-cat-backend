import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

type ValidateSource = 'body' | 'query';

function makeValidateRequest(source: ValidateSource, schema: Joi.Schema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const data = source === 'body' ? req.body : req.query;
    const { error, value } = schema.validate(data, { abortEarly: false });
    if (error) {
      const err = new Error(error.message) as Error & { code: string; details: unknown };
      err.code = 'VALIDATION_ERROR';
      err.details = error.details.map((d) => ({
        field: d.path.join('.'),
        message: d.message,
      }));
      return next(err);
    }
    if (source === 'body') req.body = value;
    else req.query = value;
    next();
  };
}

export function validateBody(schema: Joi.Schema) {
  return makeValidateRequest('body', schema);
}

export function validateQuery(schema: Joi.Schema) {
  return makeValidateRequest('query', schema);
}
