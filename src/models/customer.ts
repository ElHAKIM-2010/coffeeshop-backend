import { query, execute } from '../config/db';

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  created_at: string;
}

export const CustomerModel = {
  async findAll(): Promise<Customer[]> {
    const [rows] = await query<Customer>(
      'SELECT id, name, email, phone, role, created_at FROM users WHERE role = ? ORDER BY created_at DESC',
      ['customer']
    );
    return rows;
  },

  async findById(id: number): Promise<Customer | null> {
    const [rows] = await query<Customer>(
      'SELECT id, name, email, phone, role, created_at FROM users WHERE id = ? AND role = ?',
      [id, 'customer']
    );
    return rows[0] ?? null;
  },

  async update(id: number, data: { name?: string; phone?: string }) {
    const fields = Object.keys(data)
      .filter((k) => data[k as keyof typeof data] !== undefined)
      .map((k) => `${k} = ?`)
      .join(', ');
    if (!fields) return;
    await execute(`UPDATE users SET ${fields} WHERE id = ? AND role = 'customer'`, [...Object.values(data), id]);
  },
};
