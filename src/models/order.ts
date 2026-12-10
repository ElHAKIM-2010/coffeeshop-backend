import { query, execute, transaction } from '../config/db';

export interface OrderItem {
  id: number;
  order_id: number;
  menu_id: number;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface Order {
  id: number;
  user_id: number;
  order_number: string;
  order_type: string;
  total_price: number;
  status: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export const OrderModel = {
  async findAll(): Promise<Order[]> {
    const [rows] = await query<Order>(
      `SELECT o.*, u.name AS user_name
       FROM orders o JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC`
    );
    return rows;
  },

  async findByUser(userId: number): Promise<Order[]> {
    const [rows] = await query<Order>(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    return rows;
  },

  async findById(id: number): Promise<Order | null> {
    const [rows] = await query<Order>('SELECT * FROM orders WHERE id = ?', [id]);
    return rows[0] ?? null;
  },

  async findByOrderNumber(orderNumber: string): Promise<Order | null> {
    const [rows] = await query<Order>(
      'SELECT * FROM orders WHERE order_number = ?',
      [orderNumber]
    );
    return rows[0] ?? null;
  },

  async create(data: {
    userId: number;
    orderNumber: string;
    orderType: string;
    totalPrice: number;
    notes: string;
    items: { menuId: number; quantity: number; price: number; subtotal: number }[];
  }) {
    return await transaction(async (conn) => {
      const orderResult = await conn.execute(
        `INSERT INTO orders (user_id, order_number, order_type, total_price, notes)
         VALUES (?, ?, ?, ?, ?)`,
        [data.userId, data.orderNumber, data.orderType, data.totalPrice, data.notes]
      );
      const orderId = (orderResult[0] as any).insertId;
      const inserts = data.items.map((item) =>
        conn.execute(
          `INSERT INTO order_items (order_id, menu_id, quantity, price, subtotal)
           VALUES (?, ?, ?, ?, ?)`,
          [orderId, item.menuId, item.quantity, item.price, item.subtotal]
        )
      );
      await Promise.all(inserts);
      // Kurangi stok dalam transaksi yang sama agar pesanan + order_items + stok atomic
      await Promise.all(data.items.map((item) =>
        conn.execute(
          `UPDATE menus SET stock = stock - ? WHERE id = ? AND stock >= ?`,
          [item.quantity, item.menuId, item.quantity]
        )
      ));
      return orderId;
    });
  },

  async updateStatus(id: number, status: string) {
    await execute('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
  },

  async delete(id: number) {
    await execute('DELETE FROM orders WHERE id = ?', [id]);
  },
};

export const OrderItemModel = {
  async findByOrderId(orderId: number): Promise<OrderItem[]> {
    const [rows] = await query<OrderItem>(
      'SELECT * FROM order_items WHERE order_id = ? ORDER BY id',
      [orderId]
    );
    return rows;
  },
};
