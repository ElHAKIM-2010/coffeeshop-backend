import { Request, Response, NextFunction } from 'express';
import { body, param } from 'express-validator';
import { OrderModel, OrderItemModel } from '../models/order';
import { MenuModel } from '../models/menu';
import { PaymentModel } from '../models/payment';
import { httpError } from '../middleware/error';
import { AuthRequest } from '../middleware/auth';

export const orderValidators = {
  create: [
    body('items').isArray({ min: 1 }).withMessage('Order items must have at least 1 item'),
    body('order_type').isIn(['dine_in', 'takeaway']).withMessage('Invalid order type'),
  ],
  updateStatus: [
    param('id').isInt(),
    body('status').isIn([
      'pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled',
    ]).withMessage('Invalid order status'),
  ],
};

function generateOrderNumber(): string {
  const ts = Date.now();
  const rand = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `CS-${ts}-${rand}`;
}

export async function createOrder(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.id;
    const { items, order_type, notes } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      throw httpError('Order items required', 400);
    }

    const validItems: any[] = [];
    let totalPrice = 0;

    for (const item of items) {
      const menu = await MenuModel.findById(Number(item.menu_id));
      if (!menu) throw httpError(`Menu ${item.menu_id} not found`, 400);
      if (!menu.is_available) throw httpError(`Menu ${menu.name} is not available`, 400);
      const qty = Number(item.quantity);
      if (qty <= 0 || menu.stock < qty) {
        throw httpError(`Insufficient stock for ${menu.name}`, 400);
      }
      const subtotal = Number(menu.price) * qty;
      validItems.push({
        menuId: menu.id,
        menu_name: menu.name,
        quantity: qty,
        price: Number(menu.price),
        subtotal,
      });
      totalPrice += subtotal;
    }

    const orderNumber = generateOrderNumber();
    const orderId = await OrderModel.create({
      userId,
      orderNumber,
      orderType: order_type,
      totalPrice,
      notes: notes || '',
      items: validItems.map((v) => ({
        menuId: v.menuId,
        quantity: v.quantity,
        price: v.price,
        subtotal: v.subtotal,
      })),
    });

    const order = await OrderModel.findById(orderId);
    const orderItems = await OrderItemModel.findByOrderId(orderId);

    res.status(201).json({
      success: true,
      message: 'Order created',
      data: { ...order, items: orderItems },
    });
  } catch (err) {
    next(err);
  }
}

export async function getOrderList(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const orders = await OrderModel.findAll();
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
}

export async function getOrderById(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    const order = await OrderModel.findById(id);
    if (!order) throw httpError('Order not found', 404);
    if (req.user!.role !== 'admin' && order.user_id !== req.user!.id) {
      throw httpError('Tidak boleh mengakses pesanan orang lain', 403);
    }

    const items = await OrderItemModel.findByOrderId(id);
    const payment = await PaymentModel.findByOrderId(id);

    res.json({ success: true, data: { ...order, items, payment } });
  } catch (err) {
    next(err);
  }
}

export async function getOrderHistory(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.id;
    const orders = await OrderModel.findByUser(userId);

    const enriched = await Promise.all(
      orders.map(async (o) => ({
        ...o,
        items: await OrderItemModel.findByOrderId(o.id),
      }))
    );

    res.json({ success: true, data: enriched });
  } catch (err) {
    next(err);
  }
}

export async function updateOrderStatus(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    const order = await OrderModel.findById(id);
    if (!order) throw httpError('Order not found', 404);

    // Kembalikan stok hanya saat pertama kali dibatalkan (hindari restore ganda)
    if (status === 'cancelled' && order.status !== 'cancelled') {
      const items = await OrderItemModel.findByOrderId(id);
      for (const item of items) {
        await MenuModel.incrementStock(item.menu_id, item.quantity);
      }
    }

    await OrderModel.updateStatus(id, status);
    const updated = await OrderModel.findById(id);
    res.json({ success: true, message: `Order status updated to ${status}`, data: updated });
  } catch (err) {
    next(err);
  }
}
