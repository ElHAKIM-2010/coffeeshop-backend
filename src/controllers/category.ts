import { Request, Response, NextFunction } from 'express';
import { body, param } from 'express-validator';
import { CategoryModel } from '../models/category';
import { httpError } from '../middleware/error';

export const categoryValidators = {
  create: [
    body('name').trim().notEmpty().withMessage('Category name is required'),
  ],
};

export async function getCategories(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const categories = await CategoryModel.findAll();
    res.json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
}

export async function createCategory(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { name, description } = req.body;
    await CategoryModel.create(name, description || '');
    res.status(201).json({ success: true, message: 'Category created' });
  } catch (err) {
    next(err);
  }
}

export async function updateCategory(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    const { name, description } = req.body;
    await CategoryModel.update(id, name, description || '');
    res.json({ success: true, message: 'Category updated' });
  } catch (err) {
    next(err);
  }
}

export async function deleteCategory(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    await CategoryModel.delete(id);
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) {
    next(err);
  }
}
