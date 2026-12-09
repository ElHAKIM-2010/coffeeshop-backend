import { query, execute } from '../config/db';

export interface Category {
  id: number;
  name: string;
  description: string;
  created_at: string;
}

export const CategoryModel = {
  async findAll(): Promise<Category[]> {
    const [rows] = await query<Category>('SELECT * FROM categories ORDER BY name');
    return rows;
  },

  async findById(id: number): Promise<Category | null> {
    const [rows] = await query<Category>('SELECT * FROM categories WHERE id = ?', [id]);
    return rows[0] ?? null;
  },

  async create(name: string, description: string) {
    await execute('INSERT INTO categories (name, description) VALUES (?, ?)', [name, description]);
  },

  async update(id: number, name: string, description: string) {
    await execute('UPDATE categories SET name = ?, description = ? WHERE id = ?', [name, description, id]);
  },

  async delete(id: number) {
    await execute('DELETE FROM categories WHERE id = ?', [id]);
  },
};
