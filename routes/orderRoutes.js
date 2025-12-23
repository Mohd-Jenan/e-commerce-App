const express = require('express');
const router = express.Router();
const {placeOrder,updatePaymentStatus,getUserOrders,getOrderById} = require('../controllers/orderController');
const authMiddleware = require('../middleware/auth');
const validate = require('../middleware/validation');
const {placeOrderSchema,updatePaymentStatusSchema} = require('../validations/orderValidation');

router.use(authMiddleware);
router.post('/place', validate(placeOrderSchema), placeOrder);
router.put('/payment-status', validate(updatePaymentStatusSchema), updatePaymentStatus);
router.get('/', getUserOrders);
router.get('/:id', getOrderById);

module.exports = router;