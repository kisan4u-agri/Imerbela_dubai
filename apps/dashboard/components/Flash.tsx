/** Shows ?saved= / ?error= messages left by server actions. */
export function Flash({ saved, error }: { saved?: string; error?: string }) {
  if (error) return <p className="flash flash--error">{error}</p>;
  if (saved) return <p className="flash flash--ok">{saved}</p>;
  return null;
}
