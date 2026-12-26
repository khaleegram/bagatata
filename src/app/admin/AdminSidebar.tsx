"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/ui/BrandMark";
import { logout } from "./actions";

type IconProps = { className?: string };

function EnquiriesIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 11.5V15a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3.5M3 11.5 5.2 4.6A2 2 0 0 1 7.1 3h5.8a2 2 0 0 1 1.9 1.6L17 11.5M3 11.5h4l1 2h4l1-2h4" />
    </svg>
  );
}

function TopicsIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 9.2V4.6A1.6 1.6 0 0 1 4.6 3h4.6c.4 0 .8.2 1.1.5l6.4 6.4a1.6 1.6 0 0 1 0 2.3l-4.5 4.5a1.6 1.6 0 0 1-2.3 0L3.5 10.3a1.6 1.6 0 0 1-.5-1.1Z" />
      <circle cx="7.2" cy="7.2" r="1.1" />
    </svg>
  );
}

function LetterIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11.6 3.5H5.2a1.7 1.7 0 0 0-1.7 1.7v9.6a1.7 1.7 0 0 0 1.7 1.7h6.6" />
      <path d="M6.5 7.1h4.8M6.5 9.9h3.3" />
      <path d="m10.9 14.5 5.7-5.7a1.35 1.35 0 0 1 1.9 1.9l-5.7 5.7-2.5.6.6-2.5Z" />
    </svg>
  );
}

function WebsiteIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7.5 5h7.5v7.5M15 5l-8.5 8.5" />
    </svg>
  );
}

function SignOutIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 4H5.5A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8M12.5 6.5 16 10l-3.5 3.5M16 10H8" />
    </svg>
  );
}

const NAV_GROUPS = [
  {
    label: "Enquiries",
    items: [
      { href: "/admin", label: "Project enquiries", Icon: EnquiriesIcon },
      { href: "/admin/topics", label: "Topic claims", Icon: TopicsIcon },
    ],
  },
  {
    label: "Tools",
    items: [{ href: "/admin/letters", label: "Letter writer", Icon: LetterIcon }],
  },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/admin") {
    return (
      pathname === "/admin" ||
      (pathname.startsWith("/admin/") &&
        !pathname.startsWith("/admin/topics") &&
        !pathname.startsWith("/admin/letters"))
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="adm-sidebar">
      <Link href="/admin" className="adm-side-brand" aria-label="Bagatata admin">
        <BrandMark className="adm-side-mark" sizes="44px" alt="" />
        <span className="adm-side-brand-text">
          <strong>BAGATATA</strong>
          <small>Admin console</small>
        </span>
      </Link>

      <nav className="adm-side-nav" aria-label="Admin sections">
        {NAV_GROUPS.map((group) => (
          <div className="adm-side-group" key={group.label}>
            <span className="adm-side-label">{group.label}</span>
            {group.items.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="adm-side-link"
                  aria-current={active ? "page" : undefined}
                >
                  <item.Icon className="adm-side-icon" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="adm-side-foot">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="adm-side-link adm-side-external"
        >
          <WebsiteIcon className="adm-side-icon" />
          <span>View website</span>
        </Link>
        <form action={logout}>
          <button type="submit" className="adm-side-link adm-side-signout">
            <SignOutIcon className="adm-side-icon" />
            <span>Sign out</span>
          </button>
        </form>
      </div>
    </aside>
  );
}
