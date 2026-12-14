import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../modules/users/user.model.js';

export const authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) return res.status(401).json({ message: 'Unauthorized' });
    const payload = jwt.verify(header.slice(7), env.JWT_SECRET);
    const user = await User.findById(payload.sub)
      .populate('department', 'name program')
      .populate('departmentId', 'name program');
    if (!user || !user.isActive) return res.status(401).json({ message: 'Unauthorized' });
    if (!user.departmentId && user.department) user.departmentId = user.department;
    if (!user.department && user.departmentId) user.department = user.departmentId;
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  next();
};
