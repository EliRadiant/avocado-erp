import type { ReactNode, SVGProps } from "react";

export type IconName =
  | "overview"
  | "farmers"
  | "intake"
  | "production"
  | "quality"
  | "orders"
  | "report"
  | "leaf"
  | "oil"
  | "inventory"
  | "alert"
  | "refresh"
  | "chevron"
  | "calendar"
  | "clock"
  | "payments"
  | "accounting"
  | "users"
  | "menu"
  | "logout";

const iconShapes: Record<IconName, ReactNode> = {
  overview: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="4" rx="1.5" /><rect x="13.5" y="10.5" width="7" height="10" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /></>,
  farmers: <><path d="M16 20v-1.6a3.4 3.4 0 0 0-3.4-3.4H7.4A3.4 3.4 0 0 0 4 18.4V20" /><circle cx="10" cy="7.5" r="3.5" /><path d="M16 4.3a3.5 3.5 0 0 1 0 6.8M20 20v-1.6a3.4 3.4 0 0 0-2.5-3.3" /></>,
  intake: <><path d="M12 3.5v11" /><path d="m7.5 10 4.5 4.5 4.5-4.5" /><path d="M4 16.5v3A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5v-3" /></>,
  production: <><path d="M4 20.5V10l8-5 8 5v10.5z" /><path d="M8 20.5v-6h8v6M4 10l8 5 8-5" /></>,
  quality: <><path d="M12 3 19 6v5c0 4.7-3 8-7 10-4-2-7-5.3-7-10V6z" /><path d="m9 12 2 2 4-4" /></>,
  orders: <><path d="M5 8h14l-1 12H6z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /><path d="M9 12v.01M15 12v.01" /></>,
  report: <><path d="M5 3.5h10l4 4V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" /><path d="M14.5 3.5V8H19M8 12h8M8 16h8" /></>,
  leaf: <><path d="M20.5 3.5c-8.6.1-14.8 2.4-16.8 7.7-1.2 3.2.5 6.2 3.4 6.7 5.4 1 11.6-5.1 13.4-14.4Z" /><path d="M3.5 21c3-5.8 7.4-9.2 13.1-12" /></>,
  oil: <><path d="M12 2.8S5.7 10.1 5.7 14.6a6.3 6.3 0 1 0 12.6 0C18.3 10.1 12 2.8 12 2.8Z" /><path d="M9.3 15.2a2.8 2.8 0 0 0 2.8 2.8" /></>,
  inventory: <><path d="m12 3 8.5 4.5v9L12 21l-8.5-4.5v-9z" /><path d="m3.8 7.7 8.2 4.4 8.2-4.4M12 12.1V21" /></>,
  alert: <><path d="M12 3.5 21 20H3z" /><path d="M12 9v4.5M12 17v.01" /></>,
  refresh: <><path d="M20 7v5h-5" /><path d="M4.7 9a7.5 7.5 0 0 1 12.7-2L20 12M4 17v-5h5" /><path d="M19.3 15a7.5 7.5 0 0 1-12.7 2L4 12" /></>,
  chevron: <path d="m9 18 6-6-6-6" />,
  calendar: <><rect x="3.5" y="5" width="17" height="16" rx="2" /><path d="M7.5 3v4M16.5 3v4M3.5 10h17" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.5 2" /></>,
  payments: <><rect x="3.5" y="5" width="17" height="14" rx="2" /><path d="M3.5 9h17M7.5 14h4" /></>,
  accounting: <><path d="M5 3.5h11l3 3V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" /><path d="M15.5 3.5V7H19M8 11h8M8 15h8M8 18h5" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.8 20v-1.6A3.4 3.4 0 0 1 6.2 15h5.6a3.4 3.4 0 0 1 3.4 3.4V20M16 4.7a3.5 3.5 0 0 1 0 6.6M18 15.3a3.4 3.4 0 0 1 3.2 3.4V20" /></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  logout: <><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M12 3h7v18h-7" /></>,
};

export function Icon({
  name,
  size = 20,
  ...props
}: SVGProps<SVGSVGElement> & { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {iconShapes[name]}
    </svg>
  );
}
