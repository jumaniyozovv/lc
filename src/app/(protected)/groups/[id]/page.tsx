// src/app/(dashboard)/groups/[id]/page.tsx
import { GroupDetailView } from '@/features/groups/components/group-detail-view'

export default async function GroupDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <GroupDetailView groupId={id} />
}