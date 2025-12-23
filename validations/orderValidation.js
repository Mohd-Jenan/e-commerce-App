const Joi = require('joi');

const placeOrderSchema = Joi.object({
  use_wallet_points: Joi.boolean().default(false)
    .messages({
      'boolean.base': 'use_wallet_points must be a boolean'
    })
});

const updatePaymentStatusSchema = Joi.object({
  order_id: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required()
    .messages({
      'string.empty': 'Order ID is required',
      'string.pattern.base': 'Invalid Order ID format',
      'any.required': 'Order ID is required'
    }),
  
  payment_status: Joi.string().valid('success', 'failed').required()
    .messages({
      'string.empty': 'Payment status is required',
      'any.only': 'Payment status must be either success or failed'
    })
});

module.exports = {placeOrderSchema,updatePaymentStatusSchema};