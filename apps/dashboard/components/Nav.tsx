"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const GROUPS = [
  { title: "Sales", links: [{ href: "/", label: "Overview" }, { href: "/orders", label: "Orders" }] },
  { title: "Catalogue", links: [{ href: "/products", label: "Products" }, { href: "/inventory", label: "Inventory" }] },
  { title: "People", links: [{ href: "/dealers", label: "Dealers" }, { href: "/customers", label: "Customers" }, { href: "/messages", label: "Messages" }] },
  { title: "Store", links: [{ href: "/stores", label: "Stores" }, { href: "/settings", label: "Settings" }] },
];

export function Nav({ name, storefrontUrl, logout, counts }: { name: string; storefrontUrl: string; logout: () => Promise<void>; counts: Record<string, number> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  return (
    <aside className={`sidebar ${open ? "is-open" : ""}`}>
      <div className="sidebar__top">
        <Link href="/" className="brand"><img src="/logo.svg" alt="Imerbela" /> <small>admin</small></Link>
        <button className="sidebar__toggle" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
      </div>
      <nav onClick={() => setOpen(false)}>
        {GROUPS.map((g) => (
          <div key={g.title} className="nav-group">
            <span>{g.title}</span>
            {g.links.map((l) => <Link key={l.href} href={l.href} className={active(l.href) ? "is-active" : ""}>{l.label}{counts[l.href] > 0 && <b className="nav-count">{counts[l.href]}</b>}</Link>)}
          </div>
        ))}
        <a href={storefrontUrl} target="_blank" rel="noreferrer">View store ↗</a>
      </nav>
      <div className="sidebar__foot">
        <span>{name}</span>
        <form action={logout}><button className="link">Log out</button></form>
      </div>
    </aside>
  );
}
