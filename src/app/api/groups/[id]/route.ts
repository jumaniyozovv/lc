import { NextRequest, NextResponse } from 'next/server'
import * as groupService from '@/backend/services/group.service'
import { requireAuth } from '@/backend/lib/auth-guard'

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(_req: NextRequest, context: RouteContext) {
    const auth = requireAuth(_req, ["ADMIN"]);
    if (auth.response) return auth.response;

  try {
    const { id } = await context.params
    const result = await groupService.getGroupById(id)

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode }
      )
    }

    return NextResponse.json(result.data, { status: result.statusCode })
  } catch (error) {
    console.error('GET /api/groups/[id] error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
    const auth = requireAuth(req, ["ADMIN"]);
    if (auth.response) return auth.response;
  
  try {
    const { id } = await context.params
    const body = await req.json()

    const result = await groupService.updateGroup(id, {
      name: body.name,
      code: body.code,
      description: body.description,
      status: body.status,
      ...(body.monthlyFee !== undefined && {
        monthlyFee: Number(body.monthlyFee),
      }),
      subjectId: body.subjectId,
      teacherId: body.teacherId,
    })

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode }
      )
    }

    return NextResponse.json(result.data, { status: result.statusCode })
  } catch (error) {
    console.error('PATCH /api/groups/[id] error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
    const auth = requireAuth(_req, ["ADMIN"]);
    if (auth.response) return auth.response;

  try {
    const { id } = await context.params
    const result = await groupService.deleteGroup(id)

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode }
      )
    }

    return NextResponse.json(result.data, { status: result.statusCode })
  } catch (error) {
    console.error('DELETE /api/groups/[id] error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}