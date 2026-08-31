import jwt from 'jsonwebtoken';
import { UserModel } from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'eventpulse-super-secret-key-2026';

export const generateToken = (id, role) => {
  return jwt.sign({ id, role }, JWT_SECRET, { expiresIn: '7d' });
};

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);

      const user = await UserModel.findById(decoded.id);
      if (!user) {
        return res.status(401).json({ message: 'User not found or authorization revoked.' });
      }

      req.user = user;
      return next();
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized, token invalid or expired.' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no bearer token provided.' });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'User authentication required.' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Role forbidden: ${req.user.role} is not permitted to access this resource. Requires one of [${roles.join(', ')}]`,
      });
    }

    // If role is Speaker, also verify that status is Approved
    if (req.user.role === 'Speaker' && req.user.status !== 'Approved') {
      return res.status(403).json({
        message: `Speaker access restricted: Your account is currently '${req.user.status}'. Awaiting Admin approval.`,
      });
    }

    next();
  };
};

export default { generateToken, protect, authorize };
