import { NextRequest, NextResponse } from 'next/server'
import * as enrollmentService from '@/backend/services/enrollment.service'
import type {
  EnrollmentSortField,
  EnrollmentStatusType,
  SortOrder,
} from '@/backend/types/enrollment.types'
import { requireAuth } from '@/backend/lib/auth-guard'

export async function GET(req: NextRequest) {
    const auth = requireAuth(req, ["ADMIN"]);
    if (auth.response) return auth.response;

  try {
    const { searchParams } = req.nextUrl

    const result = await enrollmentService.getAllEnrollments({
      page: Number(searchParams.get('page')) || 1,
      limit: Number(searchParams.get('limit')) || 10,
      groupId: searchParams.get('groupId') || undefined,
      studentId: searchParams.get('studentId') || undefined,
      status: (searchParams.get('status') as EnrollmentStatusType) || undefined,
      search: searchParams.get('search') || undefined,
      sortBy: (searchParams.get('sortBy') as EnrollmentSortField) || 'enrolledAt',
      sortOrder: (searchParams.get('sortOrder') as SortOrder) || 'desc',
    })

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode })
    }

    return NextResponse.json(result.data, { status: result.statusCode })
  } catch (error) {
    console.error('GET /api/enrollments error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const auth = requireAuth(req, ['ADMIN']) // or ['ADMIN', 'TEACHER']
  if (auth.response) return auth.response
  try {
    const body = await req.json()

    const result = await enrollmentService.createEnrollment({
      studentId: body.studentId,
      groupId: body.groupId,
      monthlyFee:
        body.monthlyFee === undefined || body.monthlyFee === null || body.monthlyFee === ''
          ? null
          : Number(body.monthlyFee),
    })

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode })
    }

    return NextResponse.json(result.data, { status: result.statusCode })
  } catch (error) {
    console.error('POST /api/enrollments error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}