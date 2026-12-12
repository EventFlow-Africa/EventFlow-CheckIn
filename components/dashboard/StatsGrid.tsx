import { CalendarDays, CheckCheck, TrendingUp, Users } from "lucide-react";
import { StatCard } from "./StatCard";

type StatsGridProps = { events: number; registered: number; checkedIn: number; rate: number; remaining: number };

export function StatsGrid({ events, registered, checkedIn, rate, remaining }: StatsGridProps) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatCard index={0} label="Events" value={events} hint="All your events, in one place" icon={CalendarDays} tone="green" />
      <StatCard index={1} label="Total registrations" value={registered} hint="Eligible tickets across your events" icon={Users} tone="blue" />
      <StatCard index={2} label="Checked-in attendees" value={checkedIn} hint="Verified and ready to experience" icon={CheckCheck} tone="amber" />
      <StatCard index={3} label="Attendance rate" value={rate} suffix="%" hint={`${remaining} attendees yet to check in`} icon={TrendingUp} tone="green" />
    </div>
  );
}