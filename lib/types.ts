import type { EntryType } from "@/models/CalendarEntry";

/** Serialized employee sent to the client. */
export interface EmployeeDTO {
  id: string;
  name: string;
  addedDate: string; // ISO
}

/** Serialized calendar entry sent to the client. */
export interface CalendarEntryDTO {
  id: string;
  employeeId: string;
  date: string; // ISO (UTC midnight)
  type: EntryType;
  weekKey: string;
}

export interface CurrentUser {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  wfhQuotaPerWeek: number;
}
