const Joi = require('joi');

const addToCartSchema = Joi.object({
  product_id: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required()
    .messages({
      'string.empty': 'Product ID is required',
      'string.pattern.base': 'Invalid Product ID format',
      'any.required': 'Product ID is required'
    }),
  
  quantity: Joi.number().integer().min(1).required()
    .messages({
      'number.base': 'Quantity must be a number',
      'number.min': 'Quantity must be at least 1',
      'any.required': 'Quantity is required'
    })
});

const updateCartSchema = Joi.object({
  product_id: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required()
    .messages({
      'string.empty': 'Product ID is required',
      'string.pattern.base': 'Invalid Product ID format',
      'any.required': 'Product ID is required'
    }),
  
  quantity: Joi.number().integer().min(1).required()
    .messages({
      'number.base': 'Quantity must be a number',
      'number.min': 'Quantity must be at least 1',
      'any.required': 'Quantity is required'
    })
});

const removeFromCartSchema = Joi.object({
  product_id: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required()
    .messages({
      'string.empty': 'Product ID is required',
      'string.pattern.base': 'Invalid Product ID format',
      'any.required': 'Product ID is required'
    })
});

module.exports = {addToCartSchema, updateCartSchema,removeFromCartSchema};