"use client";

import { useMemo } from "react";
import { DataTable } from "@/components/common/datatable/data-table";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DeleteSessionModal } from "@/features/attendance/components/actions/delete-session-modal";
import { SessionDetailModal } from "@/features/attendance/components/actions/session-detail-modal";
import { getHistoryColumns } from "@/features/attendance/components/history-columns";
import { useAttendanceHistoryTable } from "@/features/attendance/hooks/use-attendance-history";

interface AttendanceHistoryTableProps {
  isAdmin: boolean;
  fixedGroupId?: string;
}

export function AttendanceHistoryTable({
  isAdmin,
  fixedGroupId,
}: AttendanceHistoryTableProps) {
  const {
    items,
    total,
    isLoading,
    groups,
    teachers,
    groupId,
    teacherId,
    fromDate,
    toDate,
    page,
    limit,
    detailModal,
    deleteModal,
    setPage,
    handleGroupChange,
    handleTeacherChange,
    handleFromChange,
    handleToChange,
    handleLimitChange,
  } = useAttendanceHistoryTable(fixedGroupId);

  const columns = useMemo(
    () =>
      getHistoryColumns({
        onEdit: (item) => detailModal.open(item),
        onDelete: (id) => deleteModal.open(id),
      }),
    [detailModal.open, deleteModal.open],
  );

  return (
    <div className="space-y-4">
      <DataTable
        columns={columns}
        data={items}
        total={total}
        page={page}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={handleLimitChange}
        isLoading={isLoading}
        emptyMessage="No recorded lesson sessions found."
        onRowClick={(item) => detailModal.open(item)}
        toolbarChildren={
          <div className="flex flex-wrap items-center gap-2">
            <Input
              type="date"
              value={fromDate}
              onChange={(e) => handleFromChange(e.target.value)}
              className="w-40"
              aria-label="From date"
            />
            <Input
              type="date"
              value={toDate}
              onChange={(e) => handleToChange(e.target.value)}
              className="w-40"
              aria-label="To date"
            />

            {!fixedGroupId && (
              <Select value={groupId} onValueChange={handleGroupChange}>
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="All groups" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Groups</SelectItem>
                  {groups.map((g) => (
                    <SelectItem key={g.id} value={g.id}>
                      {g.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {isAdmin && (
              <Select value={teacherId} onValueChange={handleTeacherChange}>
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="All teachers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Teachers</SelectItem>
                  {teachers.map((u) => (
                    <SelectItem key={u.teacher!.id} value={u.teacher!.id}>
                      {u.firstName} {u.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        }
      />

      <SessionDetailModal
        open={detailModal.isOpen}
        onOpenChange={detailModal.onOpenChange}
        sessionId={detailModal.data?.id ?? null}
        onRequestDelete={(id) => deleteModal.open(id)}
      />

      <DeleteSessionModal
        open={deleteModal.isOpen}
        onOpenChange={deleteModal.onOpenChange}
        sessionId={deleteModal.data}
      />
    </div>
  );
}
