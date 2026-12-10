"use client"
import { Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useSubjectsCards } from '../hooks/use-subject-cards'
import { SubjectCard } from './subject-card'
import { CreateSubjectModal } from './actions/create-subject-modal'
import { EditSubjectModal } from './actions/edit-subject-modal'
import { DeleteSubjectModal } from './actions/delete-subject-modal'

export function SubjectsGrid() {
  const {
    subjects,
    isLoading,
    filters,
    createModal,
    editModal,
    deleteModal,
    setSearch,
    setSort,
  } = useSubjectsCards()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={filters.search ?? ''}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subjects..."
            className="pl-9"
          />
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={`${filters.sortBy ?? 'name'}:${filters.sortOrder ?? 'asc'}`}
            onValueChange={setSort}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name:asc">Name (A–Z)</SelectItem>
              <SelectItem value="name:desc">Name (Z–A)</SelectItem>
              <SelectItem value="createdAt:desc">Newest first</SelectItem>
            </SelectContent>
          </Select>

          <Button onClick={() => createModal.open()}>
            <Plus className="mr-2 h-4 w-4" />
            Add Subject
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-40 rounded-xl" />
          ))}
        </div>
      ) : subjects.length === 0 ? (
        <div className="flex h-44 flex-col items-center justify-center rounded-lg border border-dashed text-center">
          <p className="text-sm font-medium text-muted-foreground">
            No subjects found.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => createModal.open()}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add your first subject
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              onEdit={editModal.open}
              onDelete={deleteModal.open}
            />
          ))}
        </div>
      )}

      <CreateSubjectModal
        open={createModal.isOpen}
        onOpenChange={createModal.onOpenChange}
      />

      <EditSubjectModal
        subject={editModal.data}
        open={editModal.isOpen}
        onOpenChange={editModal.onOpenChange}
      />

      <DeleteSubjectModal
        subject={deleteModal.data}
        open={deleteModal.isOpen}
        onOpenChange={deleteModal.onOpenChange}
      />
    </div>
  )
}