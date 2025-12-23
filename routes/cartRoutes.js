const express = require('express');
const router = express.Router();
const {addToCart,getCart,updateCartItem,removeFromCart,clearCart} = require('../controllers/cartController');
const authMiddleware = require('../middleware/auth');
const validate = require('../middleware/validation');
const {addToCartSchema,updateCartSchema,removeFromCartSchema} = require('../validations/cartValidation');

router.use(authMiddleware);
router.post('/add', validate(addToCartSchema), addToCart);
router.get('/', getCart);
router.put('/update', validate(updateCartSchema), updateCartItem);
router.delete('/remove', validate(removeFromCartSchema), removeFromCart);
router.delete('/clear', clearCart);

module.exports = router;