import { NextRequest, NextResponse } from 'next/server'
import * as groupService from '@/backend/services/group.service'
import type {
  GroupSortField,
  GroupStatusType,
  SortOrder,
} from '@/backend/types/group.types'
import { requireAuth } from '@/backend/lib/auth-guard'

export async function GET(req: NextRequest) {
    const auth = requireAuth(req, ["ADMIN"]);
    if (auth.response) return auth.response;

  try {
    const { searchParams } = req.nextUrl

    const page = Number(searchParams.get('page')) || 1
    const limit = Number(searchParams.get('limit')) || 10
    const search = searchParams.get('search') || undefined
    const status = (searchParams.get('status') as GroupStatusType) || undefined
    const subjectId = searchParams.get('subjectId') || undefined
    const teacherId = searchParams.get('teacherId') || undefined
    const sortBy = (searchParams.get('sortBy') as GroupSortField) || 'name'
    const sortOrder = (searchParams.get('sortOrder') as SortOrder) || 'asc'

    const result = await groupService.getAllGroups({
      page,
      limit,
      search,
      status,
      subjectId,
      teacherId,
      sortBy,
      sortOrder,
    })

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode }
      )
    }

    return NextResponse.json(result.data, { status: result.statusCode })
  } catch (error) {
    console.error('GET /api/groups error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
    const auth = requireAuth(req, ['ADMIN']) // or ['ADMIN', 'TEACHER']
  if (auth.response) return auth.response
  try {
    const body = await req.json()

    const result = await groupService.createGroup({
      name: body.name,
      code: body.code,
      description: body.description,
      status: body.status,
      monthlyFee: Number(body.monthlyFee),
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
    console.error('POST /api/groups error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}