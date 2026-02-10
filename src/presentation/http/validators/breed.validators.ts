import Joi from 'joi';

export const searchBreedsQuerySchema = Joi.object({
  q: Joi.string().min(1).required(),
}).unknown(true);

export const imagesByBreedIdQuerySchema = Joi.object({
  breed_id: Joi.string().min(1).required(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  page: Joi.number().integer().min(0).optional(),
}).unknown(true);
