export type NavItem = {
  href: string;
  label: string;
  /** Short description used by the command menu and terminal. */
  description: string;
  /** Shown in the primary header navigation. */
  primary?: boolean;
};

export const navItems: NavItem[] = [
  { href: "/", label: "Home", description: "The overview" },
  { href: "/works", label: "Work", description: "Every project with its full story, fifteen of them on film", primary: true },
  { href: "/developer", label: "Developer", description: "Engineering, stack and experience", primary: true },
  { href: "/designer", label: "Designer", description: "Interface, brand and motion work", primary: true },
  { href: "/blog", label: "Writing", description: "Essays and notes", primary: true },
  { href: "/about", label: "About", description: "Story, principles and now", primary: true },
  { href: "/resume", label: "Résumé", description: "The full résumé, printable", primary: true },
  { href: "/contact", label: "Contact", description: "Start a conversation" },
  { href: "/intermini", label: "Terminal", description: "Navigate the site from a shell" },
];

export function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
