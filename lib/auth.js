import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import getDb from './db';

// The signing secret must come from the environment. In production there is no
// fallback: a missing or weak JWT_SECRET refuses to sign/verify instead of using
// a value anyone can read in the source. A throwaway value is only allowed in dev.
function getSecret() {
  const s = process.env.JWT_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV !== 'production') return 'dev-only-insecure-jwt-secret-change-me';
  throw new Error('JWT_SECRET is missing or too short (min. 32 characters)');
}

export function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, getSecret(), { expiresIn: '24h' });
}

export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    if (!token) return null;
    const decoded = jwt.verify(token, getSecret());
    const db = getDb();
    const user = await db.prepare('SELECT id, name, email, role, director_id, investor_id, phone, company_id FROM users WHERE id = ?').get(decoded.id);
    return user || null;
  } catch {
    return null;
  }
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, getSecret());
  } catch {
    return null;
  }
}
