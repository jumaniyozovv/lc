"use client"

import { BookOpen, MoreHorizontal, Pencil, Trash2, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { Subject } from '../types'

interface SubjectCardProps {
  subject: Subject
  onEdit: (subject: Subject) => void
  onDelete: (subject: Subject) => void
}

export function SubjectCard({ subject, onEdit, onDelete }: SubjectCardProps) {
  return (
    <Card className="flex flex-col justify-between transition-shadow hover:shadow-sm">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-base">{subject.name}</CardTitle>
            <CardDescription className="text-xs">
              Added {new Date(subject.createdAt).toLocaleDateString()}
            </CardDescription>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Subject actions</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(subject)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit subject
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(subject)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete subject
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>

      <CardContent className="pb-3">
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {subject.description || 'No description provided.'}
        </p>
      </CardContent>

      <CardFooter className="border-t pt-3">
        <Badge variant="secondary" className="gap-1.5 font-normal">
          <Users className="h-3.5 w-3.5" />
          {subject._count.groups}{' '}
          {subject._count.groups === 1 ? 'group' : 'groups'}
        </Badge>
      </CardFooter>
    </Card>
  )
}