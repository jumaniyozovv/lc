import { AttendanceView } from "@/features/attendance/components/attendance-view";

export default function AttendancePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Attendance</h1>
        <p className="text-sm text-muted-foreground">
          Take daily class roll call, log extra sessions, and review past
          attendance records.
        </p>
      </div>

      <AttendanceView />
    </div>
  );
}
