import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { authMiddleware } from './auth'

const TEST_SECRET = 'test-secret-key'

// Helper to build a minimal mock Request
function buildReq(authHeader?: string): Partial<Request> {
  return {
    headers: authHeader ? { authorization: authHeader } : {},
  }
}

// Helper to build a mock Response with chainable status/json
function buildRes(): { res: Partial<Response>; statusCode: number | undefined; body: unknown } {
  const ctx: { statusCode: number | undefined; body: unknown } = {
    statusCode: undefined,
    body: undefined,
  }

  const json = vi.fn((data: unknown) => {
    ctx.body = data
    return res
  })

  const status = vi.fn((code: number) => {
    ctx.statusCode = code
    return { json } as unknown as Response
  })

  const res = { status, json } as unknown as Partial<Response>

  return { res, ...ctx }
}

describe('authMiddleware', () => {
  let originalSecret: string | undefined

  beforeEach(() => {
    originalSecret = process.env.JWT_SECRET
    process.env.JWT_SECRET = TEST_SECRET
  })

  afterEach(() => {
    process.env.JWT_SECRET = originalSecret
  })

  it('valid token → req.userId is set and next() is called', async () => {
    const userId = 'user-abc-123'
    const token = jwt.sign({ userId }, TEST_SECRET, { expiresIn: '1h' })

    const req = buildReq(`Bearer ${token}`) as Request
    const { res } = buildRes()
    const next = vi.fn() as NextFunction

    await authMiddleware(req, res as Response, next)

    expect(req.userId).toBe(userId)
    expect(next).toHaveBeenCalledOnce()
    expect((res as any).status).not.toHaveBeenCalled()
  })

  it('missing Authorization header → 401 returned, next() NOT called', async () => {
    const req = buildReq() as Request
    const { res, statusCode } = buildRes()
    const next = vi.fn() as NextFunction

    // Capture the status/json calls via the mock
    let capturedStatus: number | undefined
    let capturedBody: unknown
    const jsonMock = vi.fn((data: unknown) => { capturedBody = data })
    const statusMock = vi.fn((code: number) => { capturedStatus = code; return { json: jsonMock } })
    ;(res as any).status = statusMock

    await authMiddleware(req, res as Response, next)

    expect(capturedStatus).toBe(401)
    expect(capturedBody).toEqual({ error: 'Unauthorized' })
    expect(next).not.toHaveBeenCalled()
  })

  it('Authorization header without Bearer prefix → 401 returned, next() NOT called', async () => {
    const req = buildReq('Token some-value') as Request
    const next = vi.fn() as NextFunction

    let capturedStatus: number | undefined
    let capturedBody: unknown
    const jsonMock = vi.fn((data: unknown) => { capturedBody = data })
    const statusMock = vi.fn((code: number) => { capturedStatus = code; return { json: jsonMock } })
    const res = { status: statusMock } as unknown as Response

    await authMiddleware(req, res, next)

    expect(capturedStatus).toBe(401)
    expect(capturedBody).toEqual({ error: 'Unauthorized' })
    expect(next).not.toHaveBeenCalled()
  })

  it('malformed token (not a valid JWT) → 401 returned, next() NOT called', async () => {
    const req = buildReq('Bearer this.is.not.a.valid.jwt') as Request
    const next = vi.fn() as NextFunction

    let capturedStatus: number | undefined
    let capturedBody: unknown
    const jsonMock = vi.fn((data: unknown) => { capturedBody = data })
    const statusMock = vi.fn((code: number) => { capturedStatus = code; return { json: jsonMock } })
    const res = { status: statusMock } as unknown as Response

    await authMiddleware(req, res, next)

    expect(capturedStatus).toBe(401)
    expect(capturedBody).toEqual({ error: 'Unauthorized' })
    expect(next).not.toHaveBeenCalled()
  })

  it('expired token → 401 returned, next() NOT called', async () => {
    const userId = 'user-expired-456'
    // Sign a token that expired 1 second ago
    const token = jwt.sign({ userId }, TEST_SECRET, { expiresIn: -1 })

    const req = buildReq(`Bearer ${token}`) as Request
    const next = vi.fn() as NextFunction

    let capturedStatus: number | undefined
    let capturedBody: unknown
    const jsonMock = vi.fn((data: unknown) => { capturedBody = data })
    const statusMock = vi.fn((code: number) => { capturedStatus = code; return { json: jsonMock } })
    const res = { status: statusMock } as unknown as Response

    await authMiddleware(req, res, next)

    expect(capturedStatus).toBe(401)
    expect(capturedBody).toEqual({ error: 'Unauthorized' })
    expect(next).not.toHaveBeenCalled()
    expect(req.userId).toBeUndefined()
  })
})
