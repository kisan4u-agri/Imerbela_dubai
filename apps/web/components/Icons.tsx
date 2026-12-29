type P = { size?: number };
const svg = (size = 22) => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true });

export const SearchIcon = ({ size }: P) => (
  <svg {...svg(size)}><circle cx="11" cy="11" r="7.5" /><path d="m20.5 20.5-4.2-4.2" /></svg>
);
export const UserIcon = ({ size }: P) => (
  <svg {...svg(size)}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
);
export const BagIcon = ({ size }: P) => (
  <svg {...svg(size)}><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></svg>
);
export const MenuIcon = ({ size }: P) => (
  <svg {...svg(size)}><path d="M3 6h18M3 12h18M3 18h18" /></svg>
);
export const CloseIcon = ({ size }: P) => (
  <svg {...svg(size)}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const LeafIcon = ({ size }: P) => (
  <svg {...svg(size)}><path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15" /><path d="M5 19c3-4 6-6 10-8" /></svg>
);
export const FlaskIcon = ({ size }: P) => (
  <svg {...svg(size)}><path d="M9 3h6M10 3v6L4.5 19a1.3 1.3 0 0 0 1.1 2h12.8a1.3 1.3 0 0 0 1.1-2L14 9V3" /><path d="M7.5 14h9" /></svg>
);
export const ShieldIcon = ({ size }: P) => (
  <svg {...svg(size)}><path d="M12 3 5 6v5c0 4.5 3 8.5 7 10 4-1.5 7-5.5 7-10V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></svg>
);
export const TruckIcon = ({ size }: P) => (
  <svg {...svg(size)}><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="18" r="1.8" /><circle cx="17.5" cy="18" r="1.8" /></svg>
);
export const ChevronLeft = ({ size }: P) => (
  <svg {...svg(size)}><path d="m15 5-7 7 7 7" /></svg>
);
export const ChevronRight = ({ size }: P) => (
  <svg {...svg(size)}><path d="m9 5 7 7-7 7" /></svg>
);
export const HomeIcon = ({ size }: P) => (
  <svg {...svg(size)}><path d="M4 11 12 4l8 7v9h-5.5v-5h-5v5H4z" /></svg>
);
export const GridIcon = ({ size }: P) => (
  <svg {...svg(size)}><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" /></svg>
);
export const SheetIcon = ({ size }: P) => (
  <svg {...svg(size)}><path d="M5 3h14v18H5zM9 8h6M9 12h6M9 16h4" /></svg>
);
