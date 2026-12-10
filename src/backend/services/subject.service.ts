import * as subjectRepo from '@/backend/repositories/subject.repository'
import type {
  CreateSubjectInput,
  PaginatedSubjectsResponse,
  ServiceResponse,
  SubjectFilters,
  SubjectItem,
  UpdateSubjectInput,
} from '@/backend/types/subject.types'

function normalizeDescription(value?: string | null): string | null | undefined {
  if (value === undefined) return undefined
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

export async function getAllSubjects(
  filters: SubjectFilters = {}
): Promise<ServiceResponse<PaginatedSubjectsResponse>> {
  const page = Math.max(1, Math.floor(Number(filters.page) || 1))
  const limit = Math.min(100, Math.max(1, Math.floor(Number(filters.limit) || 50)))
  const skip = (page - 1) * limit

  const { subjects, total } = await subjectRepo.findManyPaginated({
    skip,
    take: limit,
    search: filters.search,
    sortBy: filters.sortBy || 'name',
    sortOrder: filters.sortOrder || 'asc',
  })

  return {
    success: true,
    statusCode: 200,
    data: {
      data: subjects,
      total,
    },
  }
}

export async function getSubjectById(
  id: string
): Promise<ServiceResponse<SubjectItem>> {
  const subject = await subjectRepo.findSubjectById(id)
  if (!subject) {
    return { success: false, statusCode: 404, error: 'Subject not found' }
  }

  return {
    success: true,
    statusCode: 200,
    data: subject,
  }
}

export async function createSubject(
  data: CreateSubjectInput
): Promise<ServiceResponse<SubjectItem>> {
  const name = data.name?.trim()
  if (!name) {
    return { success: false, statusCode: 400, error: 'Subject name is required' }
  }

  const existing = await subjectRepo.findSubjectByName(name)
  if (existing) {
    return {
      success: false,
      statusCode: 409,
      error: 'Subject with this name already exists',
    }
  }

  const created = await subjectRepo.createSubjectRecord({
    name,
    description: normalizeDescription(data.description) ?? null,
  })

  return {
    success: true,
    statusCode: 201,
    message: 'Subject created successfully',
    data: created,
  }
}

export async function updateSubject(
  id: string,
  data: UpdateSubjectInput
): Promise<ServiceResponse<SubjectItem>> {
  const existing = await subjectRepo.findSubjectById(id)
  if (!existing) {
    return { success: false, statusCode: 404, error: 'Subject not found' }
  }

  const trimmedName = data.name?.trim()
  if (data.name !== undefined && !trimmedName) {
    return { success: false, statusCode: 400, error: 'Subject name cannot be empty' }
  }

  if (trimmedName) {
    const duplicate = await subjectRepo.findSubjectByName(trimmedName)
    if (duplicate && duplicate.id !== id) {
      return {
        success: false,
        statusCode: 409,
        error: 'Subject with this name already exists',
      }
    }
  }

  const updated = await subjectRepo.updateSubjectRecord(id, {
    ...(trimmedName !== undefined && { name: trimmedName }),
    ...(data.description !== undefined && {
      description: normalizeDescription(data.description),
    }),
  })

  return {
    success: true,
    statusCode: 200,
    message: 'Subject updated successfully',
    data: updated,
  }
}

export async function deleteSubject(
  id: string
): Promise<ServiceResponse<{ id: string }>> {
  const existing = await subjectRepo.findSubjectById(id)
  if (!existing) {
    return { success: false, statusCode: 404, error: 'Subject not found' }
  }

  if (existing._count.groups > 0) {
    return {
      success: false,
      statusCode: 409,
      error: 'Cannot delete subject while groups are assigned to it',
    }
  }

  await subjectRepo.deleteSubjectRecord(id)

  return {
    success: true,
    statusCode: 200,
    message: 'Subject deleted successfully',
    data: { id },
  }
}