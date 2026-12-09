import { query } from '../config/db';

export interface ReportDashboard {
  total_revenue: number;
  total_orders: number;
  total_menus: number;
  total_customers: number;
}

export interface RecentOrder {
  id: number;
  order_number: string;
  user_name: string;
  total_price: number;
  status: string;
  created_at: string;
}

export interface SalesSummary {
  date: string;
  total: number;
  count: number;
}

export const ReportModel = {
  async dashboard(): Promise<ReportDashboard> {
    const [rev] = await query<{ total: number }>(
      `SELECT COALESCE(SUM(o.total_price),0) AS total FROM orders o JOIN payments p ON p.order_id = o.id WHERE p.payment_status = 'paid'`
    );
    const [orders] = await query<{ total: number }>('SELECT COUNT(*) AS total FROM orders');
    const [menus] = await query<{ total: number }>('SELECT COUNT(*) AS total FROM menus');
    const [customers] = await query<{ total: number }>("SELECT COUNT(*) AS total FROM users WHERE role = 'customer'");
    return {
      total_revenue: Number(rev[0].total),
      total_orders: Number(orders[0].total),
      total_menus: Number(menus[0].total),
      total_customers: Number(customers[0].total),
    };
  },

  async recentOrders(): Promise<RecentOrder[]> {
    const [rows] = await query<RecentOrder>(
      `SELECT o.id, o.order_number, u.name AS user_name, o.total_price, o.status, o.created_at
       FROM orders o JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC LIMIT 10`
    );
    return rows;
  },

  async salesByDate(days = 7): Promise<SalesSummary[]> {
    const [rows] = await query<SalesSummary>(
      `SELECT DATE(o.created_at) AS date,
              COALESCE(SUM(o.total_price),0) AS total,
              COUNT(*) AS count
       FROM orders o JOIN payments p ON p.order_id = o.id
       WHERE p.payment_status = 'paid' AND o.created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
       GROUP BY DATE(o.created_at)
       ORDER BY date`,
      [days]
    );
    return rows;
  },
};
