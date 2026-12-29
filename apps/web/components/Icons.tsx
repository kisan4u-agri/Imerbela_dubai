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
export const HeartIcon = ({ size, filled }: P & { filled?: boolean }) => (
  <svg {...svg(size)} fill={filled ? "currentColor" : "none"}><path d="M12 20s-7.5-4.6-9-9.4C1.900 7 4.300 4.500 7.200 4.500c2 0 3.700 1.100 4.800 3 1.100-1.900 2.800-3 4.800-3 2.900 0 5.300 2.500 4.200 6.100C19.500 15.400 12 20 12 20Z" /></svg>
);
export const PinIcon = ({ size }: P) => (
  <svg {...svg(size)}><path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21Z" /><circle cx="12" cy="9.500" r="2.500" /></svg>
);
export const SoundIcon = ({ size, on }: P & { on: boolean }) => (
  <svg {...svg(size)}><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500H4Z" />{on ? <path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11" /> : <path d="m16 10 4.500 4.500M20.500 10 16 14.500" />}</svg>
);
export const PlayIcon = ({ size, playing }: P & { playing: boolean }) => (
  <svg {...svg(size)}>{playing ? <path d="M8.500 6v12M15.500 6v12" /> : <path d="M8 5.500v13l10-6.500L8 5.500Z" />}</svg>
);
export const GlobeIcon = ({ size }: P) => (
  <svg {...svg(size)}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3.800 6 3.800 9S15 18 12 21c-3-3-3.800-6-3.800-9S9 6 12 3Z" /></svg>
);
export const PhoneIcon = ({ size }: P) => (
  <svg {...svg(size)}><path d="M5 4h4l1.500 5-2.300 1.600a12 12 0 0 0 5.200 5.200L15 13.500l5 1.500v4a1.500 1.500 0 0 1-1.600 1.500C10.500 20 4 13.500 3.500 5.600A1.500 1.500 0 0 1 5 4Z" /></svg>
);
export const StoreIcon = ({ size }: P) => (
  <svg {...svg(size)}><path d="M4 10v10h16V10M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM10 20v-5h4v5" /></svg>
);
export const BoxIcon = ({ size }: P) => (
  <svg {...svg(size)}><path d="m12 3 8.500 4.500v9L12 21l-8.500-4.500v-9L12 3ZM3.500 7.500 12 12l8.500-4.500M12 12v9" /></svg>
);
