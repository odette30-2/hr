"use client";

import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";

type LeaveEvent = {
  employee: string;
  type: string;
  startDay: number;
  endDay: number;
  color: string;
};

type Props = {
  events: LeaveEvent[];
  year: number;
  month: number;
  daysInMonth: number;
  firstDayOfWeek: number;
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const TYPE_COLORS: Record<string, string> = {
  "Congé annuel": "bg-blue-500",
  "Congé de maladie": "bg-amber-400",
  "Congé de maternité": "bg-pink-500",
  "Congé exceptionnel": "bg-emerald-500",
};

export function LeaveCalendarClient({ events, year, month, daysInMonth, firstDayOfWeek }: Props) {
  const t = useTranslations("leavePage");
  const today = new Date().getDate();
  const isCurrentMonth = new Date().getMonth() === month && new Date().getFullYear() === year;

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const getEventsForDay = (day: number) =>
    events.filter((e) => day >= e.startDay && day <= e.endDay);

  const isWeekend = (day: number) => {
    const dow = (firstDayOfWeek + day - 1) % 7;
    return dow === 5 || dow === 6;
  };

  const uniqueTypes = Array.from(new Set(events.map((e) => e.type)));

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/leave">
          <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <PageHeader title={t("calendarTitle")} subtitle={t("calendarSubtitle")} />
      </div>

      <div className="flex flex-wrap gap-3">
        {uniqueTypes.map((type) => (
          <div key={type} className="flex items-center gap-1.5 text-xs text-gray-600">
            <div className={`h-2.5 w-2.5 rounded ${TYPE_COLORS[type] || "bg-blue-500"}`} />
            {type}
          </div>
        ))}
        {events.length === 0 && (
          <p className="text-sm text-gray-400">Aucun congé approuvé ce mois</p>
        )}
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">{MONTHS[month]} {year}</h3>
        </div>

        <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg bg-gray-200">
          {WEEKDAYS.map((day) => (
            <div key={day} className="bg-gray-900 py-2 text-center text-xs font-semibold text-white">
              {day}
            </div>
          ))}
          {cells.map((day, idx) => {
            if (day === null) {
              return <div key={`e-${idx}`} className="bg-gray-50 p-2 min-h-[80px]" />;
            }
            const dayEvents = getEventsForDay(day);
            const weekend = isWeekend(day);
            return (
              <div
                key={day}
                className={[
                  "min-h-[80px] p-1.5",
                  weekend ? "bg-gray-100" : "bg-white",
                ].join(" ")}
              >
                <span className={[
                  "inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold",
                  weekend ? "text-gray-400" : "text-gray-900",
                  isCurrentMonth && day === today ? "bg-blue-500 text-white" : "",
                ].join(" ")}>
                  {day}
                </span>
                <div className="mt-0.5 space-y-0.5">
                  {dayEvents.slice(0, 2).map((ev, i) => (
                    <div
                      key={`${ev.employee}-${i}`}
                      className={`truncate rounded px-1 py-0.5 text-[10px] font-medium text-white ${TYPE_COLORS[ev.type] || ev.color}`}
                      title={`${ev.employee} — ${ev.type}`}
                    >
                      {ev.employee}
                    </div>
                  ))}
                  {dayEvents.length > 2 && (
                    <span className="text-[10px] text-gray-400">+{dayEvents.length - 2}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
