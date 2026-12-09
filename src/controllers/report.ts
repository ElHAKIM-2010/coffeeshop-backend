import { Request, Response, NextFunction } from 'express';
import { ReportModel } from '../models/report';

export async function getDashboard(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const [dashboard, recentOrders, sales] = await Promise.all([
      ReportModel.dashboard(),
      ReportModel.recentOrders(),
      ReportModel.salesByDate(7),
    ]);
    res.json({
      success: true,
      data: { dashboard, recentOrders, sales },
    });
  } catch (err) {
    next(err);
  }
}

export async function getTransactions(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { PaymentModel } = await import('../models/payment');
    const payments = await PaymentModel.findAll();
    res.json({ success: true, data: payments });
  } catch (err) {
    next(err);
  }
}

export async function getSales(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const days = Number(req.query.days) || 7;
    const sales = await ReportModel.salesByDate(days);
    res.json({ success: true, data: sales });
  } catch (err) {
    next(err);
  }
}
