import * as enrollmentRepo from '@/backend/repositories/enrollment.repository'
import type {
  CreateEnrollmentInput,
  EnrollmentFilters,
  EnrollmentItem,
  PaginatedEnrollmentsResponse,
  ServiceResponse,
  UpdateEnrollmentInput,
} from '@/backend/types/enrollment.types'

export async function getAllEnrollments(
  filters: EnrollmentFilters = {}
): Promise<ServiceResponse<PaginatedEnrollmentsResponse>> {
  const page = Math.max(1, Math.floor(Number(filters.page) || 1))
  const limit = Math.min(100, Math.max(1, Math.floor(Number(filters.limit) || 10)))
  const skip = (page - 1) * limit

  const { enrollments, total } = await enrollmentRepo.findManyPaginated({
    skip,
    take: limit,
    groupId: filters.groupId,
    studentId: filters.studentId,
    status: filters.status,
    search: filters.search,
    sortBy: filters.sortBy || 'enrolledAt',
    sortOrder: filters.sortOrder || 'desc',
  })

  return {
    success: true,
    statusCode: 200,
    data: { data: enrollments, total },
  }
}


export async function createEnrollment(
  data: CreateEnrollmentInput
): Promise<ServiceResponse<EnrollmentItem>> {
  const conflict = await enrollmentRepo.findStudentScheduleConflict(
    data.studentId,
    data.groupId,
  );
  if (conflict) {
    return { success: false, statusCode: 409, error: conflict };
  }

  if (!data.studentId || !data.groupId) {
    return {
      success: false,
      statusCode: 400,
      error: 'Student and group are required',
    }
  }

  if (
    data.monthlyFee !== undefined &&
    data.monthlyFee !== null &&
    Number(data.monthlyFee) < 0
  ) {
    return {
      success: false,
      statusCode: 400,
      error: 'Custom monthly fee must be 0 or greater',
    }
  }

  const [hasStudent, hasGroup] = await Promise.all([
    enrollmentRepo.studentExists(data.studentId),
    enrollmentRepo.groupExists(data.groupId),
  ])

  if (!hasStudent) {
    return { success: false, statusCode: 404, error: 'Student not found' }
  }
  if (!hasGroup) {
    return { success: false, statusCode: 404, error: 'Group not found' }
  }

  const existing = await enrollmentRepo.findByStudentAndGroup(
    data.studentId,
    data.groupId
  )

  if (existing) {
    if (existing.status === 'ACTIVE') {
      return {
        success: false,
        statusCode: 409,
        error: 'Student is already enrolled in this group',
      }
    }

    // Re-activate previously withdrawn/completed enrollment
    const reactivated = await enrollmentRepo.updateEnrollmentRecord(existing.id, {
      status: 'ACTIVE',
      enrolledAt: new Date(),
      leftAt: null,
      monthlyFee:
        data.monthlyFee !== undefined && data.monthlyFee !== null
          ? Number(data.monthlyFee)
          : null,
    })

    return {
      success: true,
      statusCode: 201,
      message: 'Student re-enrolled successfully',
      data: reactivated,
    }
  }

  const created = await enrollmentRepo.createEnrollmentRecord({
    studentId: data.studentId,
    groupId: data.groupId,
    monthlyFee:
      data.monthlyFee !== undefined && data.monthlyFee !== null
        ? Number(data.monthlyFee)
        : null,
  })

  return {
    success: true,
    statusCode: 201,
    message: 'Student enrolled successfully',
    data: created,
  }
}

export async function updateEnrollment(
  id: string,
  data: UpdateEnrollmentInput
): Promise<ServiceResponse<EnrollmentItem>> {


  const existing = await enrollmentRepo.findEnrollmentById(id)
  if (!existing) {
    return { success: false, statusCode: 404, error: 'Enrollment not found' }
  }

  const conflict = await enrollmentRepo.findStudentScheduleConflict(
    existing.studentId,
    existing.groupId,
  );
  if (conflict) {
    return { success: false, statusCode: 409, error: conflict };
  }

  if (
    data.monthlyFee !== undefined &&
    data.monthlyFee !== null &&
    Number(data.monthlyFee) < 0
  ) {
    return {
      success: false,
      statusCode: 400,
      error: 'Custom monthly fee must be 0 or greater',
    }
  }

  let leftAtUpdate: Date | null | undefined
  if (data.status !== undefined) {
    leftAtUpdate = data.status === 'ACTIVE' ? null : (existing.leftAt ?? new Date())
  }

  const updated = await enrollmentRepo.updateEnrollmentRecord(id, {
    ...(data.status !== undefined && { status: data.status }),
    ...(data.monthlyFee !== undefined && {
      monthlyFee: data.monthlyFee !== null ? Number(data.monthlyFee) : null,
    }),
    ...(leftAtUpdate !== undefined && { leftAt: leftAtUpdate }),
  })

  return {
    success: true,
    statusCode: 200,
    message: 'Enrollment updated successfully',
    data: updated,
  }
}

export async function deleteEnrollment(
  id: string
): Promise<ServiceResponse<{ id: string }>> {
  const existing = await enrollmentRepo.findEnrollmentById(id)
  if (!existing) {
    return { success: false, statusCode: 404, error: 'Enrollment not found' }
  }

  if (existing._count.payments > 0) {
    return {
      success: false,
      statusCode: 409,
      error:
        'Cannot remove enrollment with payment history. Set status to WITHDRAWN instead.',
    }
  }

  await enrollmentRepo.deleteEnrollmentRecord(id)

  return {
    success: true,
    statusCode: 200,
    message: 'Student removed from group',
    data: { id },
  }
}