import { NextRequest, NextResponse } from 'next/server'
import * as enrollmentService from '@/backend/services/enrollment.service'
import { requireAuth } from '@/backend/lib/auth-guard';

type RouteContext = { params: Promise<{ id: string }> }

export async function PATCH(req: NextRequest, context: RouteContext) {
    const auth = requireAuth(req, ["ADMIN"]);
    if (auth.response) return auth.response;
  
  try {
    const { id } = await context.params
    const body = await req.json()

    const result = await enrollmentService.updateEnrollment(id, {
      status: body.status,
      ...(body.monthlyFee !== undefined && {
        monthlyFee:
          body.monthlyFee === null || body.monthlyFee === ''
            ? null
            : Number(body.monthlyFee),
      }),
    })

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode })
    }

    return NextResponse.json(result.data, { status: result.statusCode })
  } catch (error) {
    console.error('PATCH /api/enrollments/[id] error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
    const auth = requireAuth(_req, ["ADMIN"]);
    if (auth.response) return auth.response;

  try {
    const { id } = await context.params
    const result = await enrollmentService.deleteEnrollment(id)

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode })
    }

    return NextResponse.json(result.data, { status: result.statusCode })
  } catch (error) {
    console.error('DELETE /api/enrollments/[id] error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}