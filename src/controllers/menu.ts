import { Request, Response, NextFunction } from 'express';
import { body, param } from 'express-validator';
import { MenuModel, Menu } from '../models/menu';
import { CategoryModel } from '../models/category';
import { httpError } from '../middleware/error';
import { AuthRequest } from '../middleware/auth';

export const menuValidators = {
  create: [
    body('name').trim().notEmpty().withMessage('Menu name is required'),
    body('description').trim(),
    body('price').isNumeric().notEmpty().withMessage('Valid price required'),
    body('stock').isNumeric().notEmpty().withMessage('Stock must be a number'),
  ],
  update: [
    param('id').isInt().withMessage('Valid menu id required'),
    body('name').trim().notEmpty().withMessage('Menu name is required'),
  ],
};

export async function getMenuList(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { categoryId, search, available } = req.query;
    const filters: any = {};
    if (categoryId) filters.categoryId = Number(categoryId);
    if (search) filters.search = String(search);
    if (available === 'true') filters.availableOnly = true;
    const menus = await MenuModel.findAll(filters);
    res.json({ success: true, data: menus });
  } catch (err) {
    next(err);
  }
}

export async function getMenuById(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    const menu = await MenuModel.findById(id);
    if (!menu) throw httpError('Menu not found', 404);
    res.json({ success: true, data: menu });
  } catch (err) {
    next(err);
  }
}

export async function createMenu(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { name, description, price, image, stock, category_id } = req.body;
    let categoryId: number | null = null;
    if (category_id) {
      const cat = await CategoryModel.findById(Number(category_id));
      if (!cat) throw httpError('Category not found', 400);
      categoryId = cat.id;
    }
    const menuId = await MenuModel.create({
      category_id: categoryId,
      name,
      description: description || '',
      price: Number(price),
      image: image || '',
      stock: Number(stock),
    });
    const menu = await MenuModel.findById(menuId);
    res.status(201).json({ success: true, message: 'Menu created', data: menu });
  } catch (err) {
    next(err);
  }
}

export async function updateMenu(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    const existing = await MenuModel.findById(id);
    if (!existing) throw httpError('Menu not found', 404);
    const { name, description, price, image, stock, is_available, category_id } = req.body;

    let categoryId: number | null = existing.category_id;
    if (category_id !== undefined) {
      if (category_id) {
        const cat = await CategoryModel.findById(Number(category_id));
        if (!cat) throw httpError('Category not found', 400);
        categoryId = cat.id;
      } else {
        categoryId = null;
      }
    }

    await MenuModel.update(id, {
      category_id: categoryId ?? null,
      name: name || existing.name,
      description: description ?? existing.description,
      price: Number(price || existing.price),
      image: image ?? existing.image,
      stock: Number(stock ?? existing.stock),
      is_available: is_available !== undefined ? (is_available ? 1 : 0) : existing.is_available,
    });

    const menu = await MenuModel.findById(id);
    res.json({ success: true, message: 'Menu updated', data: menu });
  } catch (err) {
    next(err);
  }
}

export async function deleteMenu(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    await MenuModel.delete(id);
    res.json({ success: true, message: 'Menu deleted' });
  } catch (err) {
    next(err);
  }
}
