import { Sidebar } from "@/components/dashboard/Sidebar";
import { CalendarView } from "@/components/calendar/CalendarView";

export default function DashboardPage() {
  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <Sidebar />
      <CalendarView />
    </div>
  );
}
