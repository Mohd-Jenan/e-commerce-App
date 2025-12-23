const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const User = require('../models/User');
const mongoose = require('mongoose');

const placeOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { use_wallet_points = false } = req.body;
    const userId = req.user.id;

    const cart = await Cart.findOne({ user: userId }).populate('items.product').session(session);

    if (!cart || cart.items.length === 0) {
      await session.abortTransaction();
      return res.status(400).json({success: false,message: 'Cart is empty'});
    }
    let totalAmount = 0;
    const orderItems = [];

    for (const item of cart.items) {
      const product = await Product.findById(item.product._id).session(session);

      if (product.stock < item.quantity) {
        await session.abortTransaction();
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}`
        });
      }

      const itemTotal = product.price * item.quantity;
      totalAmount += itemTotal;
      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price
      });

      product.stock -= item.quantity;
      await product.save({ session });
    }

    const user = await User.findById(userId).session(session);
    let walletPointsUsed = 0;
    if (use_wallet_points && user.wallet_points > 0) {
      walletPointsUsed = Math.min(user.wallet_points, totalAmount);
      totalAmount -= walletPointsUsed;
      user.wallet_points -= walletPointsUsed;
      await user.save({ session });
    }

    const order = await Order.create([{
      user: userId,
      items: orderItems,
      total_amount: totalAmount,
      wallet_points_used: walletPointsUsed,
      payment_status: 'pending'
    }], { session });

    cart.items = [];
    await cart.save({ session });
    await session.commitTransaction();
    await order[0].populate('items.product');

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: {
        order: order[0]
      }
    });
  } catch (error) {
    await session.abortTransaction();
    console.error('Place order error:', error);
    res.status(500).json({success: false,message: 'Server error',error: error.message});
  } finally {
    session.endSession();
  }
};

const updatePaymentStatus = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { order_id, payment_status } = req.body;
    const order = await Order.findById(order_id).session(session);

    if (!order) {
      await session.abortTransaction();
      return res.status(404).json({success: false,message: 'Order not found'});
    }

    if (order.payment_status !== 'pending') {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: `Order payment status is already ${order.payment_status}`
      });
    }

    if (payment_status === 'failed') {
      for (const item of order.items) {
        const product = await Product.findById(item.product).session(session);
        if (product) {
          product.stock += item.quantity;
          await product.save({ session });
        }
      }

      if (order.wallet_points_used > 0) {
        const user = await User.findById(order.user).session(session);
        if (user) {
          user.wallet_points += order.wallet_points_used;
          await user.save({ session });
        }
      }
    }

    order.payment_status = payment_status;
    await order.save({ session });

    await session.commitTransaction();

    await order.populate('items.product');

    res.json({success: true,message: `Payment status updated to ${payment_status}`,data: { order }});
  } catch (error) {
    await session.abortTransaction();
    console.error('Update payment status error:', error);
    res.status(500).json({success: false,message: 'Server error',error: error.message });
  } finally {
    session.endSession();
  }
};

const getUserOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    const orders = await Order.find({ user: userId })
      .populate('items.product')
      .sort({ createdAt: -1 });

    res.json({success: true,data: { orders }});
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({success: false,message: 'Server error',error: error.message});
  }
};

const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const order = await Order.findOne({
      _id: id,
      user: userId
    }).populate('items.product');

    if (!order) {
      return res.status(404).json({success: false,message: 'Order not found'});
    }

    res.json({success: true,data: { order }});
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({success: false,message: 'Server error',error: error.message});
  }
};

module.exports = {placeOrder,updatePaymentStatus,getUserOrders,getOrderById};