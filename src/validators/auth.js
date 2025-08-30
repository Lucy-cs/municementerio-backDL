import Joi from 'joi';

export const loginSchema = Joi.object({
  correo:   Joi.string().max(100).required(),
  password: Joi.string().required()
});

export const refreshSchema = Joi.object({
  refreshToken: Joi.string().required()
});

export const logoutSchema = Joi.object({
  refreshToken: Joi.string().required()
});
