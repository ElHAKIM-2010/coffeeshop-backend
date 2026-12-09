import { Request, Response, NextFunction } from 'express';
import { body, param } from 'express-validator';
import { CustomerModel } from '../models/customer';
import { httpError } from '../middleware/error';

export const customerValidators = {
  update: [
    param('id').isInt().withMessage('Valid customer id required'),
  ],
};

export async function getCustomers(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const customers = await CustomerModel.findAll();
    res.json({ success: true, data: customers });
  } catch (err) {
    next(err);
  }
}

export async function getCustomerById(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    const customer = await CustomerModel.findById(id);
    if (!customer) throw httpError('Customer not found', 404);
    res.json({ success: true, data: customer });
  } catch (err) {
    next(err);
  }
}

export async function updateCustomer(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    const { name, phone } = req.body;
    const customer = await CustomerModel.findById(id);
    if (!customer) throw httpError('Customer not found', 404);
    await CustomerModel.update(id, { name: name || customer.name, phone: phone ?? customer.phone });
    res.json({ success: true, message: 'Customer updated' });
  } catch (err) {
    next(err);
  }
}
