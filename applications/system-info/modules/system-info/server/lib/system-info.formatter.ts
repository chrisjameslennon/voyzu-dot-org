export function formatBytes(value: number): string {
  if (!Number.isFinite(value)) return "Unavailable";
  const units = ["B", "KiB", "MiB", "GiB", "TiB"];
  let amount = value;
  let index = 0;
  while (amount >= 1024 && index < units.length - 1) {
    amount /= 1024;
    index += 1;
  }
  return `${amount.toFixed(index === 0 ? 0 : 2)} ${units[index]}`;
}

export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const parts = [days ? `${days}d` : "", hours ? `${hours}h` : "", `${minutes}m`].filter(Boolean);
  return parts.join(" ");
}

export function percentage(part: number, total: number): string {
  return total > 0 ? `${((part / total) * 100).toFixed(1)}%` : "Unavailable";
}

export function redactEnvironmentValue(value: string): string {
  const characters = Array.from(value);
  if (characters.length <= 2) return "*".repeat(characters.length);
  const visible = Math.min(3, Math.max(1, Math.floor(characters.length * 0.15)));
  return characters.slice(0, visible).join("") +
    "*".repeat(characters.length - 2 * visible) +
    characters.slice(-visible).join("");
}

const selectedEnvironmentVariables = new Set([
  "NODE_ENV",
  "CHROME_EXECUTABLE_PATH",
]);

export function formatEnvironmentVariables(environment: NodeJS.ProcessEnv) {
  const items: { label: string; value: string; mono: boolean }[] = [];
  for (const [label, value] of Object.entries(environment)) {
    const name = label.toUpperCase();
    if (value === undefined) continue;
    const redact = name.startsWith("VOYZU") || name.startsWith("VERCEL");
    if (!redact && !selectedEnvironmentVariables.has(name)) continue;
    items.push({
      label,
      value: redact ? redactEnvironmentValue(value) : value,
      mono: true,
    });
  }
  for (const label of ["NODE_ENV", "CHROME_EXECUTABLE_PATH"]) {
    if (!items.some(item => item.label.toUpperCase() === label)) {
      items.push({ label, value: "Not set", mono: true });
    }
  }
  return items.sort((left, right) => left.label.localeCompare(right.label));
}
