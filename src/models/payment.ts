import { query, execute, transaction } from '../config/db';
import { OrderModel } from './order';

export interface Payment {
  id: number;
  order_id: number;
  payment_method: string;
  payment_status: string;
  amount: number;
  transaction_reference: string;
  created_at: string;
}

export const PaymentModel = {
  async findAll(): Promise<Payment[]> {
    const [rows] = await query<Payment>(
      `SELECT p.*, o.order_number, u.name AS user_name
       FROM payments p
       JOIN orders o ON p.order_id = o.id
       JOIN users u ON o.user_id = u.id
       ORDER BY p.created_at DESC`
    );
    return rows;
  },

  async findByOrderId(orderId: number): Promise<Payment | null> {
    const [rows] = await query<Payment>(
      'SELECT * FROM payments WHERE order_id = ?',
      [orderId]
    );
    return rows[0] ?? null;
  },

  async findById(id: number): Promise<Payment | null> {
    const [rows] = await query<Payment>('SELECT * FROM payments WHERE id = ?', [id]);
    return rows[0] ?? null;
  },

  async create(data: {
    orderId: number;
    paymentMethod: string;
    amount: number;
    transactionReference: string;
  }) {
    return await transaction(async (conn) => {
      await conn.execute(
        `INSERT INTO payments (order_id, payment_method, amount, transaction_reference)
         VALUES (?, ?, ?, ?)`,
        [data.orderId, data.paymentMethod, data.amount, data.transactionReference]
      );
      await OrderModel.updateStatus(data.orderId, 'confirmed');
      return;
    });
  },

  async updateStatus(id: number, status: string) {
    await execute('UPDATE payments SET payment_status = ? WHERE id = ?', [status, id]);
  },
};
