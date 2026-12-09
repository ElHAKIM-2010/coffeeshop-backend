import { query, execute } from '../config/db';

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  created_at: string;
}

export const UserModel = {
  async findById(id: number): Promise<User | null> {
    const [rows] = await query<User>('SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?', [id]);
    return rows[0] ?? null;
  },

  async findByEmail(email: string): Promise<(User & { password: string }) | null> {
    const [rows] = await query<User & { password: string }>(
      'SELECT id, name, email, password, phone, role, created_at FROM users WHERE email = ?',
      [email]
    );
    return rows[0] ?? null;
  },

  async create(data: { name: string; email: string; password: string; phone: string; role: string }) {
    const result = await execute(
      'INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)',
      [data.name, data.email, data.password, data.phone, data.role]
    );
    return result.insertId as number;
  },

  async update(id: number, data: { name?: string; phone?: string }) {
    const fields = Object.keys(data)
      .filter((k) => data[k as keyof typeof data] !== undefined)
      .map((k) => `${k} = ?`)
      .join(', ');
    if (!fields) return;
    await execute(`UPDATE users SET ${fields} WHERE id = ?`, [...Object.values(data), id]);
  },
};
