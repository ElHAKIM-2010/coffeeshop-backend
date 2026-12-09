import { query, execute } from '../config/db';

export interface Menu {
  id: number;
  category_id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  stock: number;
  is_available: number;
  created_at: string;
  updated_at: string;
}

export interface MenuFilters {
  categoryId?: number;
  search?: string;
  availableOnly?: boolean;
}

export interface CreateMenu {
  category_id?: number | null;
  name: string;
  description?: string;
  price: number;
  image?: string;
  stock: number;
  is_available?: number;
}

export const MenuModel = {
  async findAll(filters: MenuFilters = {}): Promise<(Menu & { category_name?: string })[]> {
    let sql = `
      SELECT m.*, c.name AS category_name
      FROM menus m LEFT JOIN categories c ON m.category_id = c.id
      WHERE 1=1
    `;
    const params: any[] = [];
    if (filters.categoryId) {
      sql += ' AND m.category_id = ?';
      params.push(filters.categoryId);
    }
    if (filters.availableOnly) sql += ' AND m.is_available = 1';
    if (filters.search) {
      sql += ' AND (m.name LIKE ? OR m.description LIKE ?)';
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }
    sql += ' ORDER BY m.created_at DESC';
    const [rows] = await query(sql, params);
    return rows;
  },

  async findById(id: number): Promise<(Menu & { category_name?: string }) | null> {
    const [rows] = await query(
      'SELECT m.*, c.name AS category_name FROM menus m LEFT JOIN categories c ON m.category_id = c.id WHERE m.id = ?',
      [id]
    );
    return rows[0] ?? null;
  },

  async create(data: CreateMenu) {
    const result = await execute(
      `INSERT INTO menus (category_id, name, description, price, image, stock, is_available)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [data.category_id ?? null, data.name, data.description, data.price, data.image ?? '', data.stock, data.is_available ?? 1]
    );
    return result.insertId as number;
  },

  async update(id: number, data: Partial<{
    category_id: number | null;
    name: string;
    description: string;
    price: number;
    image: string;
    stock: number;
    is_available: number;
  }>) {
    await execute(
      `UPDATE menus SET
        category_id = ?, name = ?, description = ?, price = ?, image = ?, stock = ?, is_available = ?
       WHERE id = ?`,
      [
        data.category_id ?? null,
        data.name,
        data.description,
        data.price,
        data.image ?? '',
        data.stock,
        data.is_available ?? 1,
        id,
      ]
    );
  },

  async delete(id: number) {
    await execute('DELETE FROM menus WHERE id = ?', [id]);
  },

  async decrementStock(menuId: number, qty: number) {
    await execute('UPDATE menus SET stock = stock - ? WHERE id = ? AND stock >= ?', [qty, menuId, qty]);
  },

  async incrementStock(menuId: number, qty: number) {
    await execute('UPDATE menus SET stock = stock + ? WHERE id = ?', [qty, menuId]);
  },
};
