import { NextRequest, NextResponse } from 'next/server'
import * as subjectService from '@/backend/services/subject.service'
import type { SortOrder, SubjectSortField } from '@/backend/types/subject.types'
import { requireAuth } from '@/backend/lib/auth-guard'

export async function GET(req: NextRequest) {
    const auth = requireAuth(req, ["ADMIN"]);
    if (auth.response) return auth.response;

  try {
    const { searchParams } = req.nextUrl

    const page = Number(searchParams.get('page')) || 1
    const limit = Number(searchParams.get('limit')) || 50
    const search = searchParams.get('search') || undefined
    const sortBy = (searchParams.get('sortBy') as SubjectSortField) || 'name'
    const sortOrder = (searchParams.get('sortOrder') as SortOrder) || 'asc'

    const result = await subjectService.getAllSubjects({
      page,
      limit,
      search,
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
    console.error('GET /api/subjects error:', error)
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

    const result = await subjectService.createSubject({
      name: body.name,
      description: body.description,
    })

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode }
      )
    }

    return NextResponse.json(result.data, { status: result.statusCode })
  } catch (error) {
    console.error('POST /api/subjects error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}