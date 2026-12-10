import * as groupRepo from '@/backend/repositories/group.repository'
import type {
  CreateGroupInput,
  GroupFilters,
  GroupListItem,
  PaginatedGroupsResponse,
  ServiceResponse,
  UpdateGroupInput,
} from '@/backend/types/group.types'

function normalizeOptionalText(value?: string | null): string | null | undefined {
  if (value === undefined) return undefined
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

export async function getAllGroups(
  filters: GroupFilters = {}
): Promise<ServiceResponse<PaginatedGroupsResponse>> {
  const page = Math.max(1, Math.floor(Number(filters.page) || 1))
  const limit = Math.min(100, Math.max(1, Math.floor(Number(filters.limit) || 10)))
  const skip = (page - 1) * limit

  const { groups, total } = await groupRepo.findManyPaginated({
    skip,
    take: limit,
    search: filters.search,
    status: filters.status,
    subjectId: filters.subjectId,
    teacherId: filters.teacherId,
    sortBy: filters.sortBy || 'name',
    sortOrder: filters.sortOrder || 'asc',
  })

  return {
    success: true,
    statusCode: 200,
    data: {
      data: groups,
      total,
    },
  }
}

export async function getGroupById(
  id: string
): Promise<ServiceResponse<GroupListItem>> {
  const group = await groupRepo.findGroupById(id)

  if (!group) {
    return { success: false, statusCode: 404, error: 'Group not found' }
  }

  return {
    success: true,
    statusCode: 200,
    data: group,
  }
}

export async function createGroup(
  data: CreateGroupInput
): Promise<ServiceResponse<GroupListItem>> {
  if (!data.name?.trim()) {
    return { success: false, statusCode: 400, error: 'Group name is required' }
  }

  if (data.monthlyFee === undefined || Number(data.monthlyFee) < 0) {
    return {
      success: false,
      statusCode: 400,
      error: 'Monthly fee must be 0 or greater',
    }
  }

  const normalizedCode = normalizeOptionalText(data.code) ?? null
  if (normalizedCode) {
    const existingCode = await groupRepo.findGroupByCode(normalizedCode)
    if (existingCode) {
      return {
        success: false,
        statusCode: 409,
        error: 'Group with this code already exists',
      }
    }
  }

  const hasSubject = await groupRepo.subjectExists(data.subjectId)
  if (!hasSubject) {
    return { success: false, statusCode: 404, error: 'Subject not found' }
  }

  const teacherId = data.teacherId?.trim() || null
  if (teacherId) {
    const hasTeacher = await groupRepo.teacherExists(teacherId)
    if (!hasTeacher) {
      return { success: false, statusCode: 404, error: 'Teacher not found' }
    }
  }

  const created = await groupRepo.createGroupRecord({
    name: data.name.trim(),
    code: normalizedCode,
    description: normalizeOptionalText(data.description) ?? null,
    status: data.status ?? 'ACTIVE',
    monthlyFee: Number(data.monthlyFee),
    subjectId: data.subjectId,
    teacherId,
  })

  return {
    success: true,
    statusCode: 201,
    message: 'Group created successfully',
    data: created,
  }
}

export async function updateGroup(
  id: string,
  data: UpdateGroupInput
): Promise<ServiceResponse<GroupListItem>> {
  const existingGroup = await groupRepo.findGroupById(id)
  if (!existingGroup) {
    return { success: false, statusCode: 404, error: 'Group not found' }
  }

  if (data.monthlyFee !== undefined && Number(data.monthlyFee) < 0) {
    return {
      success: false,
      statusCode: 400,
      error: 'Monthly fee must be 0 or greater',
    }
  }

  const normalizedCode = normalizeOptionalText(data.code)
  if (normalizedCode) {
    const codeOwner = await groupRepo.findGroupByCode(normalizedCode)
    if (codeOwner && codeOwner.id !== id) {
      return {
        success: false,
        statusCode: 409,
        error: 'Group with this code already exists',
      }
    }
  }

  if (data.subjectId !== undefined) {
    const hasSubject = await groupRepo.subjectExists(data.subjectId)
    if (!hasSubject) {
      return { success: false, statusCode: 404, error: 'Subject not found' }
    }
  }

  const normalizedTeacherId =
    data.teacherId === undefined ? undefined : data.teacherId?.trim() || null

  if (normalizedTeacherId) {
    const hasTeacher = await groupRepo.teacherExists(normalizedTeacherId)
    if (!hasTeacher) {
      return { success: false, statusCode: 404, error: 'Teacher not found' }
    }
  }

  const updated = await groupRepo.updateGroupRecord(id, {
    ...(data.name !== undefined && { name: data.name.trim() }),
    ...(normalizedCode !== undefined && { code: normalizedCode }),
    ...(data.description !== undefined && {
      description: normalizeOptionalText(data.description),
    }),
    ...(data.status !== undefined && { status: data.status }),
    ...(data.monthlyFee !== undefined && {
      monthlyFee: Number(data.monthlyFee),
    }),
    ...(data.subjectId !== undefined && { subjectId: data.subjectId }),
    ...(normalizedTeacherId !== undefined && { teacherId: normalizedTeacherId }),
  })

  return {
    success: true,
    statusCode: 200,
    message: 'Group updated successfully',
    data: updated,
  }
}

export async function deleteGroup(
  id: string
): Promise<ServiceResponse<{ id: string }>> {
  const existingGroup = await groupRepo.findGroupById(id)
  if (!existingGroup) {
    return { success: false, statusCode: 404, error: 'Group not found' }
  }

  const hasDependencies = await groupRepo.hasGroupDependencies(id)
  if (hasDependencies) {
    return {
      success: false,
      statusCode: 409,
      error:
        'Cannot delete group with enrollments, schedules, or sessions. Mark it as INACTIVE or COMPLETED instead.',
    }
  }

  await groupRepo.deleteGroupRecord(id)

  return {
    success: true,
    statusCode: 200,
    message: 'Group deleted successfully',
    data: { id },
  }
}