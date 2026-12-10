import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/user';
import { env } from '../config/env';
import { httpError } from '../middleware/error';
import { AuthRequest } from '../middleware/auth';

export async function register(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || typeof name !== 'string' || name.trim() === '') throw httpError('Nama wajib diisi', 400);
    if (!email || typeof email !== 'string' || !email.includes('@')) throw httpError('Email tidak valid', 400);
    if (!password || typeof password !== 'string' || password.length < 6) throw httpError('Password minimal 6 karakter', 400);
    const existing = await UserModel.findByEmail(email);
    if (existing) throw httpError('Email already registered', 409);

    const hashed = await bcrypt.hash(password, 10);
    const userId = await UserModel.create({ name, email, password: hashed, phone: phone || '', role: 'customer' });
    const user = await UserModel.findById(userId);
    res.status(201).json({ success: true, message: 'Registration successful', data: user });
  } catch (err) {
    next(err);
  }
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { email, password } = req.body;
    if (!email || !password) throw httpError('Email dan password wajib diisi', 400);
    const user = await UserModel.findByEmail(email);
    if (!user) throw httpError('Invalid email or password', 401);

    const match = await bcrypt.compare(password, user.password);
    if (!match) throw httpError('Invalid email or password', 401);

    const token = jwt.sign(
      { userId: user.id, role: user.role, name: user.name, email: user.email },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn } as jwt.SignOptions
    );

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { name, phone } = req.body;
    if (name == null && phone == null) throw httpError('Tidak ada data yang diupdate', 400);
    if (name != null && (typeof name !== 'string' || name.trim() === '')) throw httpError('Nama tidak valid', 400);
    if (phone != null && typeof phone !== 'string') throw httpError('Nomor telepon tidak valid', 400);

    await UserModel.update(req.user!.id, {
      name: name != null ? name.trim() : undefined,
      phone: phone != null ? phone.trim() : undefined,
    });

    const user = await UserModel.findById(req.user!.id);
    if (!user) throw httpError('User not found', 404);
    res.json({ success: true, message: 'Profil diperbarui', data: user });
  } catch (err) {
    next(err);
  }
}

export async function profile(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const user = await UserModel.findById(req.user!.id);
    if (!user) throw httpError('User not found', 404);
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}
