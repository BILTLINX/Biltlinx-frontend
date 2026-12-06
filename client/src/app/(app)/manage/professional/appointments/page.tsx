"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { showSuccessToast } from "@/components/shared/AppToast";
import { AppShell } from "@/components/shared/AppShell";
import { ManageHeader } from "@/components/shared/ManageHeader";
import { ManageStat } from "@/components/shared/ManageOverviewParts";
import { ProfessionalTabs } from "@/components/shared/ManageTabs";
import { PageContainer } from "@/components/shared/PageContainer";
import { useSearchTerm } from "@/context/SearchContext";
import { comingSoonHref } from "@/lib/coming-soon";
import { BOOKABLE_SERVICES, BOOKING_RULES, PROFESSIONAL_APPOINTMENT_DAYS, type AppointmentTone } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

const TAG_TONE: Record<AppointmentTone, string> = {
  video: "bg-[#eff5ff] text-[#1465e6]",
  person: "bg-[#dcfce7] text-[#15803d]",
  paid: "bg-[#fef3c7] text-[#b45309]",
  office: "bg-[#f1f5f9] text-[#334155]",
};

/** The columns of the table, so the header and every row line up. */
const COLUMNS = "grid grid-cols-[130px_minmax(0,2fr)_minmax(0,1.5fr)_120px] items-center gap-x-6";
const BUTTON = "whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-[7px] text-sm font-medium leading-[1.4] text-[#0f172a] hover:bg-gray-50";

/** Manage · Professional · Appointments (Figma node 1083:34861): the schedule of consultations and visits, and what clients can book, laid out like the landlord's Listings. There is no appointments API yet, so everything here is sample data. */
export default function ProfessionalAppointmentsPage() {
  const router = useRouter();
  const needle = useSearchTerm().trim().toLowerCase();
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(BOOKABLE_SERVICES.map((service) => [service.id, service.on])));
  const comingSoon = (feature: string) => () => router.push(comingSoonHref(feature));

  const days = PROFESSIONAL_APPOINTMENT_DAYS.map((day) => ({ ...day, appointments: day.appointments.filter((item) => !needle || `${item.title} ${item.who}`.toLowerCase().includes(needle)) })).filter((day) => day.appointments.length > 0);
  const total = days.reduce((count, day) => count + day.appointments.length, 0);
  const allAppointments = PROFESSIONAL_APPOINTMENT_DAYS.flatMap((day) => day.appointments);

  function toggle(id: string, title: string) {
    const next = !on[id];
    setOn((current) => ({ ...current, [id]: next }));
    showSuccessToast(`${title} ${next ? "can be booked" : "is closed to bookings"}`);
  }

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer>
        <ManageHeader role="Professional" action={{ label: "New appointment", onClick: comingSoon("New appointment") }} />

        <ProfessionalTabs active="appointments" />

        <section className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Appointment health</h2>
              <p className="text-[13px] text-[#64748a]">Consultations, design reviews and site visits. Clients book the slots you open.</p>
            </div>
            <button type="button" onClick={comingSoon("Booking settings")} className={BUTTON}>
              Booking settings
            </button>
            <span className="shrink-0 rounded-full bg-[#fef3c7] px-2 py-px text-[10px] font-medium leading-4 text-[#b45309]">Sample data</span>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <ManageStat label="Upcoming" hint="Booked appointments" value={allAppointments.length} />
            <ManageStat label="Today" hint="On your day" value={PROFESSIONAL_APPOINTMENT_DAYS[0]?.appointments.length ?? 0} />
            <ManageStat label="Bookable services" hint="Open to clients" value={BOOKABLE_SERVICES.filter((service) => on[service.id]).length} />
            <ManageStat label="Booking window" hint={BOOKING_RULES[1]?.value ?? ""} value={BOOKING_RULES[0]?.value ?? "—"} />
          </div>
        </section>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
          <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
            <div className="flex flex-col gap-1 px-6 py-6 leading-[1.4]">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">Upcoming appointments</h2>
              <p className="text-[13px] text-[#64748a]">{total} shown</p>
            </div>

            <div className={cn(COLUMNS, "bg-[#fbfcfe] px-6 py-3 text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.6px] text-[#94a3b8]")}>
              <span>Time</span>
              <span>Appointment</span>
              <span>Type</span>
              <span />
            </div>

            {days.map((day) => (
              <div key={day.label}>
                <p className="border-t border-[#eef2f6] bg-[#f8fafc] px-6 py-2 text-[12px] font-semibold text-[#64748a]">{day.label}</p>
                {day.appointments.map((appointment) => (
                  <div key={appointment.id} className={cn(COLUMNS, "h-20 border-t border-[#eef2f6] px-6 py-4 hover:bg-[#fbfcfe]")}>
                    <span className="whitespace-nowrap text-sm font-semibold text-[#0f172a]">{appointment.time}</span>
                    <div className="flex min-w-0 flex-col gap-px leading-[1.4]">
                      <span className="truncate text-[15px] font-medium text-[#0f172a]">{appointment.title}</span>
                      <span className="truncate text-[13px] text-[#64748a]">{appointment.who}</span>
                    </div>
                    <div>
                      <span className={cn("whitespace-nowrap rounded-full px-2.5 py-[3px] text-[11px] font-medium leading-4", TAG_TONE[appointment.tag.tone])}>{appointment.tag.label}</span>
                    </div>
                    <div className="flex justify-end">
                      <button type="button" onClick={comingSoon(appointment.action === "Join" ? "Join call" : appointment.action === "Directions" ? "Directions" : "Appointment details")} className={BUTTON}>
                        {appointment.action}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))}

            {total === 0 && <p className="border-t border-[#eef2f6] px-6 py-10 text-center text-sm text-[#64748a]">No appointments match.</p>}
          </section>

          <section className="flex w-full shrink-0 flex-col gap-3 rounded-2xl border border-[#e2e8f0] bg-white p-6 lg:w-[380px]">
            <h2 className="text-[17px] font-semibold text-[#0f172a]">What clients can book</h2>
            {BOOKABLE_SERVICES.map((service) => (
              <div key={service.id} className="flex items-center gap-2.5 border-t border-[#eef2f6] py-2.5">
                <div className="flex min-w-0 flex-1 flex-col leading-[1.4]">
                  <span className="text-sm font-medium text-[#0f172a]">{service.title}</span>
                  <span className="text-xs text-[#64748a]">{service.price}</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on[service.id]}
                  aria-label={`${service.title} bookable`}
                  onClick={() => toggle(service.id, service.title)}
                  className={cn("flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors", on[service.id] ? "bg-[#1465e6]" : "bg-[#cbd5e1]")}
                >
                  <span className={cn("size-4 rounded-full bg-white transition-transform", on[service.id] && "translate-x-4")} />
                </button>
              </div>
            ))}
            {BOOKING_RULES.map((rule) => (
              <div key={rule.label} className="flex items-start justify-between gap-3 text-[13px] leading-[19px]">
                <span className="text-[#64748a]">{rule.label}</span>
                <span className="text-right font-medium text-[#0f172a]">{rule.value}</span>
              </div>
            ))}
            <p className="text-xs leading-[17px] text-[#64748a]">Fees are held by Biltlinx and paid to you after the appointment.</p>
          </section>
        </div>
      </PageContainer>
    </AppShell>
  );
}
