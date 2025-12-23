const Cart = require('../models/Cart');
const Product = require('../models/Product');
const mongoose = require('mongoose');

const addToCart = async (req, res) => {
  try {
    const { product_id, quantity } = req.body;
    const userId = req.user.id;
    const product = await Product.findById(product_id);

    if (!product) {
      return res.status(404).json({success: false,message: 'Product not found'});
    }

    if (product.stock < quantity) {
      return res.status(400).json({success: false,
        message: `Insufficient stock. Available: ${product.stock}`
      });
    }
    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
      cart = await Cart.create({
        user: userId,
        items: [{ product: product_id, quantity }]
      });
    } else {
      const itemIndex = cart.items.findIndex(
        item => item.product.toString() === product_id
      );

      if (itemIndex > -1) {
        const newQuantity = cart.items[itemIndex].quantity + quantity;
        
        if (product.stock < newQuantity) {
          return res.status(400).json({
            success: false,
            message: `Insufficient stock. Available: ${product.stock}`
          });
        }
        
        cart.items[itemIndex].quantity = newQuantity;
      } else {
        cart.items.push({ product: product_id, quantity });
      }
      await cart.save();
    }
    await cart.populate('items.product');
    res.json({success: true,message: 'Item added to cart successfully',data: { cart }});
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({success: false,message: 'Server error',error: error.message});
  }
};

const getCart = async (req, res) => {
  try {
    const userId = req.user.id;

    const cart = await Cart.findOne({ user: userId }).populate('items.product');

    if (!cart) {
      return res.json({success: true,data: {cart: { items: [] },total: 0}});
    }

    const total = cart.items.reduce((sum, item) => {
      return sum + (item.product.price * item.quantity);
    }, 0);

    res.json({success: true,data: {cart,total}});
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({success: false,message: 'Server error',error: error.message});
  }
};

const updateCartItem = async (req, res) => {
  try {
    const { product_id, quantity } = req.body;
    const userId = req.user.id;

    const cart = await Cart.findOne({ user: userId });

    if (!cart) {
      return res.status(404).json({success: false,message: 'Cart not found'});
    }

    const product = await Product.findById(product_id);

    if (!product) {
      return res.status(404).json({success: false,message: 'Product not found'});
    }

    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available: ${product.stock}`
      });
    }

    const itemIndex = cart.items.findIndex(
      item => item.product.toString() === product_id
    );

    if (itemIndex === -1) {
      return res.status(404).json({success: false,message: 'Item not found in cart'});
    }

    cart.items[itemIndex].quantity = quantity;
    await cart.save();

    await cart.populate('items.product');

    res.json({success: true,message: 'Cart updated successfully',data: { cart }});
  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({success: false,message: 'Server error',error: error.message});
  }
};

const removeFromCart = async (req, res) => {
  try {
    const { product_id } = req.body;
    const userId = req.user.id;
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).json({success: false,message: 'Cart not found'});
    }

    cart.items = cart.items.filter(
      item => item.product.toString() !== product_id
    );

    await cart.save();
    await cart.populate('items.product');

    res.json({success: true,message: 'Item removed from cart successfully',data: { cart }});
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({success: false,message: 'Server error',error: error.message });
  }
};

const clearCart = async (req, res) => {
  try {
    const userId = req.user.id;

    await Cart.findOneAndUpdate(
      { user: userId },
      { items: [] },
      { new: true }
    );

    res.json({success: true,message: 'Cart cleared successfully'});
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({success: false,message: 'Server error',error: error.message});
  }
};

module.exports = {addToCart,getCart,updateCartItem,removeFromCart,clearCart};