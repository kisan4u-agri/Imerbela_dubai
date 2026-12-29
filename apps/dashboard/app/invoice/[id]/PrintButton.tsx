"use client";

export function PrintButton() {
  return <button className="btn inv-print" onClick={() => window.print()}>Print / Save as PDF</button>;
}
