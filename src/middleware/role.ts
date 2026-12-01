import type { Request, Response, NextFunction } from 'express';

export function requireShop(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ message: 'No autorizado' });
  }

  if (req.user.role !== 'SHOP') {
    return res.status(403).json({ message: 'Solo para cuentas de tienda' });
  }

  next();
}
