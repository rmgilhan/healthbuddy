// Augment Express Request to carry the authenticated userId attached by authMiddleware
declare namespace Express {
  interface Request {
    userId?: string
  }
}
