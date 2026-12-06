// Auth middleware for Next.js API routes
import { withAuth } from './with-auth'
import { requireRole, requirePermission } from './roles'

export { withAuth, requireRole, requirePermission }