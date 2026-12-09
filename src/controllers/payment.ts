import { Request, Response, NextFunction } from 'express';
import { body, param } from 'express-validator';
import { PaymentModel } from '../models/payment';
import { OrderModel } from '../models/order';

import { httpError } from '../middleware/error';
import { AuthRequest } from '../middleware/auth';

export const paymentValidators = {
  create: [
    body('order_id').isInt().withMessage('Valid order_id required'),
    body('payment_method').isIn(['cash', 'qris', 'bank_transfer'])
      .withMessage('Invalid payment method'),
  ],
};

export async function createPayment(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { order_id, payment_method, transaction_reference } = req.body;
    const orderId = Number(order_id);

    const order = await OrderModel.findById(orderId);
    if (!order) throw httpError('Order not found', 404);
    if (order.user_id !== req.user!.id && req.user!.role !== 'admin') {
      throw httpError('Cannot pay for someone else order', 403);
    }

    const existing = await PaymentModel.findByOrderId(orderId);
    if (existing) throw httpError('Payment already exists for this order', 409);

    const amount = Number(order.total_price);
    const transactionRef = transaction_reference || `PAY-${Date.now()}`;

    await PaymentModel.create({
      orderId,
      paymentMethod: payment_method,
      amount,
      transactionReference: transactionRef,
    });

    res.status(201).json({
      success: true,
      message: 'Payment recorded',
      data: {
        order_id: orderId,
        payment_method,
        amount,
        transaction_reference: transactionRef,
        payment_status: 'pending',
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getPayments(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const payments = await PaymentModel.findAll();
    res.json({ success: true, data: payments });
  } catch (err) {
    next(err);
  }
}

export async function getPaymentById(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    const payment = await PaymentModel.findById(id);
    if (!payment) throw httpError('Payment not found', 404);
    const order = await OrderModel.findById(payment.order_id);
    if (!order || (req.user!.role !== 'admin' && order.user_id !== req.user!.id)) {
      throw httpError('Tidak boleh mengakses pembayaran ini', 403);
    }
    res.json({ success: true, data: payment });
  } catch (err) {
    next(err);
  }
}

export async function updatePaymentStatus(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    const { payment_status } = req.body;
    if (!['pending', 'paid', 'failed', 'refunded'].includes(payment_status)) {
      throw httpError('Invalid payment status', 400);
    }
    await PaymentModel.updateStatus(id, payment_status);

    const payment = await PaymentModel.findById(id);
    res.json({ success: true, message: 'Payment status updated', data: payment });
  } catch (err) {
    next(err);
  }
}
