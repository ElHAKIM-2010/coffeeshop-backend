import { Router } from 'express';
import {
  authenticateToken,
  authorizeRole,
} from '../middleware/auth';
import { validate } from '../middleware/validate';

import * as AuthController from '../controllers/auth';
import * as MenuController from '../controllers/menu';
import * as CategoryController from '../controllers/category';
import * as OrderController from '../controllers/order';
import * as PaymentController from '../controllers/payment';
import * as CustomerController from '../controllers/customer';
import * as ReportController from '../controllers/report';

import { menuValidators } from '../controllers/menu';
import { categoryValidators } from '../controllers/category';
import { orderValidators } from '../controllers/order';
import { paymentValidators } from '../controllers/payment';
import { customerValidators } from '../controllers/customer';

const router = Router();

// AUTH (public)
router.post('/auth/register', AuthController.register);
router.post('/auth/login', AuthController.login);
router.get('/auth/profile', authenticateToken, AuthController.profile);
router.put('/auth/profile', authenticateToken, AuthController.updateProfile);

// MENUS
router.get('/menus', MenuController.getMenuList);
router.get('/menus/:id', MenuController.getMenuById);
router.post('/menus', authenticateToken, authorizeRole('admin'), MenuController.createMenu);
router.put('/menus/:id', authenticateToken, authorizeRole('admin'), MenuController.updateMenu);
router.delete('/menus/:id', authenticateToken, authorizeRole('admin'), MenuController.deleteMenu);

// CATEGORIES
router.get('/categories', CategoryController.getCategories);
router.post('/categories', authenticateToken, authorizeRole('admin'), CategoryController.createCategory);
router.put('/categories/:id', authenticateToken, authorizeRole('admin'), CategoryController.updateCategory);
router.delete('/categories/:id', authenticateToken, authorizeRole('admin'), CategoryController.deleteCategory);

// ORDERS
router.get('/orders', authenticateToken, authorizeRole('admin'), OrderController.getOrderList);
router.get('/orders/history', authenticateToken, authorizeRole('customer'), OrderController.getOrderHistory);
router.get('/orders/:id', authenticateToken, OrderController.getOrderById);
router.post('/orders', authenticateToken, authorizeRole('customer'), OrderController.createOrder);
router.put('/orders/:id/status', authenticateToken, authorizeRole('admin'), OrderController.updateOrderStatus);

// PAYMENTS
router.post('/payments', authenticateToken, authorizeRole('customer'), PaymentController.createPayment);
router.get('/payments', authenticateToken, authorizeRole('admin'), PaymentController.getPayments);
router.get('/payments/:id', authenticateToken, PaymentController.getPaymentById);
router.put('/payments/:id/status', authenticateToken, authorizeRole('admin'), PaymentController.updatePaymentStatus);

// CUSTOMERS
router.get('/customers', authenticateToken, authorizeRole('admin'), CustomerController.getCustomers);
router.get('/customers/:id', authenticateToken, authorizeRole('admin'), CustomerController.getCustomerById);
router.put('/customers/:id', authenticateToken, authorizeRole('admin'), CustomerController.updateCustomer);

// REPORTS
router.get('/reports/dashboard', authenticateToken, authorizeRole('admin'), ReportController.getDashboard);
router.get('/reports/transactions', authenticateToken, authorizeRole('admin'), ReportController.getTransactions);
router.get('/reports/sales', authenticateToken, authorizeRole('admin'), ReportController.getSales);

export default router;
