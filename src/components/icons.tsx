import type { JSX, SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function IconFrame({ children, ...rest }: IconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4"
      {...rest}
    >
      {children}
    </svg>
  );
}

export function CheckIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </IconFrame>
  );
}

export function PencilIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M4 20h4L19 9l-4-4L4 16v4z" />
      <path d="M13.5 6.5l4 4" />
    </IconFrame>
  );
}

export function TrashIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M4 7h16" />
      <path d="M10 11v6M14 11v6" />
      <path d="M6 7l1 13h10l1-13" />
      <path d="M9 7V4h6v3" />
    </IconFrame>
  );
}

export function ClockIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </IconFrame>
  );
}

export function UndoIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M9 14L4 9l5-5" />
      <path d="M4 9h10a6 6 0 010 12h-3" />
    </IconFrame>
  );
}

export function UserIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </IconFrame>
  );
}

export function MailIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 01-2.06 0L2 7" />
    </IconFrame>
  );
}

export function PhoneIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
    </IconFrame>
  );
}

export function LogOutIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </IconFrame>
  );
}

export function ChevronDownIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M6 9l6 6 6-6" />
    </IconFrame>
  );
}

export function PlusIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M12 5v14M5 12h14" />
    </IconFrame>
  );
}

export function ChevronRightIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M9 6l6 6-6 6" />
    </IconFrame>
  );
}

export function ChevronsLeftIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M11 17l-5-5 5-5" />
      <path d="M18 17l-5-5 5-5" />
    </IconFrame>
  );
}

export function CheckSquareIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <rect width="18" height="18" x="3" y="3" rx="3" />
      <path d="M8.5 12l2.5 2.5 4.5-5" />
    </IconFrame>
  );
}

export function CalendarIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </IconFrame>
  );
}

export function SearchIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </IconFrame>
  );
}

export function SettingsIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
    </IconFrame>
  );
}

export function WalletIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M19 7V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2v-2" />
      <path d="M19 7h2a1 1 0 011 1v8a1 1 0 01-1 1h-2a2 2 0 01-2-2V9a2 2 0 012-2z" />
      <circle cx="19" cy="12" r="0.8" fill="currentColor" />
    </IconFrame>
  );
}

export function ChevronLeftIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M15 6l-6 6 6 6" />
    </IconFrame>
  );
}

export function RepeatIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M17 2l4 4-4 4" />
      <path d="M3 11v-1a4 4 0 014-4h14" />
      <path d="M7 22l-4-4 4-4" />
      <path d="M21 13v1a4 4 0 01-4 4H3" />
    </IconFrame>
  );
}

export function LayoutGridIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <rect width="7" height="7" x="3" y="3" rx="1.5" />
      <rect width="7" height="7" x="14" y="3" rx="1.5" />
      <rect width="7" height="7" x="14" y="14" rx="1.5" />
      <rect width="7" height="7" x="3" y="14" rx="1.5" />
    </IconFrame>
  );
}

export function SunIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </IconFrame>
  );
}

export function MoonIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
    </IconFrame>
  );
}

export function DownloadIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </IconFrame>
  );
}

export function XIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M18 6L6 18M6 6l12 12" />
    </IconFrame>
  );
}

