/** Footer copyright year. Held at 2027 through the end of 2026, then follows the calendar. */
export function copyrightYear() {
  return Math.max(new Date().getFullYear(), 2027);
}
