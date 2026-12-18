// Local fixes to vendored Hairline UI files, re-applied by `pnpm --filter @workspace/ui hairline` after every upstream install.
// Each patch is an exact string swap. Already applied: skipped. Neither string found: upstream changed the code, so the script
// fails; re-check the bug on the new code (upstream may have fixed it) and update or delete the patch.
import { readFileSync, writeFileSync } from "node:fs"
import process from "node:process"
import { pathToFileURL } from "node:url"

const DIR = new URL("../src/components/hairline/", import.meta.url)

// Built-in English goes through useHairlineText(); the strings and their Vietnamese live in src/lib/hairline-messages.ts.
const TEXT =
  "Built-in English shown to users: translated via useHairlineText (the app is Vietnamese first)."
const text = (file, from, to) => ({ file, why: TEXT, from, to })
const imports = (file) =>
  text(
    file,
    'import * as React from "react";\n',
    'import * as React from "react";\nimport { useHairlineText } from "../hairline-text"; // patched (hairline/patch.mjs)\n'
  )
/** Declares `t` right after `line`, the first lines of a component's body. */
const hook = (file, line) =>
  text(
    file,
    line,
    `${line}  const t = useHairlineText(); // patched (hairline/patch.mjs)\n`
  )

// The demo-home cards (apps/dashboard features/auth) draw their own isometric house with the EmptyState helpers.
// Voice mode draws Wappi over a DitherHorizon (apps/dashboard features/copilot voice-mode.tsx) instead of the orb.
const ORB =
  "Voice mode shows Wappi (the app's character) on a dither field where the orb was: the plasma orb did not fit the brand."

const SCENE =
  "Exported for the demo-home illustrations, drawn in the EmptyState style without copying its geometry or tokens."

export const PATCHES = [
  {
    file: "combobox.tsx",
    why: "The field was 38px beside 36px (`md`) inputs and buttons.",
    from: ': "h-[38px] rounded-[19px] border bg-background pl-3 pr-2.5 text-[14px] outline-none"',
    to: ': "h-9 rounded-[18px] border bg-background pl-3 pr-2.5 text-[14px] outline-none" /* patched (hairline/patch.mjs) */',
  },
  {
    file: "settings-form.tsx",
    why: "Reset and Save were 28px (`sm`) on a page whose form controls are 36px (`md`).",
    from: "className={`h-7 cursor-pointer rounded-full px-2.5 text-[12px] font-medium text-muted-foreground",
    to: "className={/* patched (hairline/patch.mjs) */ `h-9 cursor-pointer rounded-full px-3 text-[13px] font-medium text-muted-foreground",
  },
  {
    file: "settings-form.tsx",
    why: "Save matches Reset at `md`.",
    from: '<StatusButton size="sm" status={bar}',
    to: '<StatusButton /* patched (hairline/patch.mjs) */ size="default" status={bar}',
  },
  {
    file: "segmented-control.tsx",
    why: "`md` was 34px beside 36px buttons, inputs and the ThemeToggle: the controls in one row did not line up.",
    from: 'const rootHeight = isLg ? "h-10" : isSm ? "h-7" : "h-8.5";',
    to: 'const rootHeight = isLg ? "h-10" : isSm ? "h-7" : "h-9"; /* patched (hairline/patch.mjs) */',
  },
  {
    file: "segmented-control.tsx",
    why: "The segments of the 36px `md` control.",
    from: ': "h-[30px] px-2.5 text-[12px]";',
    to: ': "h-8 px-2.5 text-[12px]"; /* patched (hairline/patch.mjs) */',
  },
  {
    file: "empty-state-scenes.ts",
    why: SCENE,
    from: "\nfunction box(",
    to: "\nexport /* patched (hairline/patch.mjs) */ function box(",
  },
  {
    file: "empty-state.tsx",
    why: SCENE,
    from: "\nfunction Shapes(",
    to: "\nexport /* patched (hairline/patch.mjs) */ function Shapes(",
  },
  {
    file: "prompt-composer.tsx",
    why: "Stop re-renders the button into Send (type=submit) during its own click, so the click's default action then submitted the form: stopping an answer also sent whatever was typed.",
    from: 'onClick={action === "stop" ? onStop : undefined}',
    to: 'onClick={action === "stop" ? (e) => { e.preventDefault(); /* patched (hairline/patch.mjs) */ onStop?.(); } : undefined}',
  },
  {
    file: "text-morph.tsx",
    why: "A morph effect run twice on the same letters (Strict Mode reconnecting a page Cache Components revealed) queued its leaving letters twice: React warned of duplicate keys `out-N`.",
    from: "setLeaving((l) => [...l, ...glyphs.filter((g) => !kept.has(g.key)).map(",
    to: "setLeaving((l) => [...l, ...glyphs.filter((g) => !kept.has(g.key) && /* patched (hairline/patch.mjs) */ !l.some((o) => o.key === g.key)).map(",
  },
  {
    file: "combo-chart.tsx",
    why: 'The change chip ignored `locales`: it read "9.3%" beside Vietnamese figures with a decimal comma.',
    from: '<NumberRoll value={visible ? Math.abs(change) : 0} format={{ style: "percent", maximumFractionDigits: 1 }} duration={700} />',
    to: '<NumberRoll value={visible ? Math.abs(change) : 0} format={{ style: "percent", maximumFractionDigits: 1 }} locales={/* patched (hairline/patch.mjs) */ locales} duration={700} />',
  },
  {
    file: "toast-stack.tsx",
    why: "getServerSnapshot returned a new [] on every call: React warns on every page (Toaster sits in the root layout).",
    from: "const getNone = () => [] as ToastData[];",
    to: "const NONE: ToastData[] = [];\nconst getNone = () => NONE;",
  },
  {
    file: "dropdown-menu.tsx",
    why: "The menu portals to <body>, which a modal <dialog> (Sheet, Dialog) makes inert and covers: the account menu in the mobile sidebar Sheet could not be clicked (no sign out on phones).",
    from: "          document.body,\n        )}",
    to: '          // patched (hairline/patch.mjs): inside a modal <dialog> the rest of the page is inert, so open in it.\n          anchor.current?.closest("dialog") ?? document.body,\n        )}',
  },
  {
    file: "popover.tsx",
    why: "Same as dropdown-menu: portalled to <body>, the panel opened behind a modal <dialog> (the account popover in the mobile sidebar Sheet).",
    from: "          document.body,\n        )}",
    to: '          // patched (hairline/patch.mjs): inside a modal <dialog> the rest of the page is inert, so open in it.\n          anchor.current?.closest("dialog") ?? document.body,\n        )}',
  },
  {
    file: "floating.ts",
    why: "Escape closed the menu and also the Sheet/Dialog around it (the native <dialog> closes on an Escape keydown that is not cancelled).",
    from: '      if (e.key !== "Escape") return;\n      e.stopPropagation();',
    to: '      if (e.key !== "Escape") return;\n      e.preventDefault(); // patched (hairline/patch.mjs): keep the surrounding <dialog> open\n      e.stopPropagation();',
  },
  {
    file: "trend-chart.tsx",
    why: "The screen-reader table is sr-only, but a <table> ignores `height: 1px`: one row per bucket stretched the page by a screen of empty scroll (dashboard Overview). A div wrapper keeps it 1px.",
    from: '        <table className="sr-only">\n          <caption>{label}</caption>',
    to: '        // patched (hairline/patch.mjs): a <table> ignores the 1px height of sr-only, so a div carries it.\n        <div className="sr-only"><table>\n          <caption>{label}</caption>',
  },
  {
    file: "trend-chart.tsx",
    why: "Closes the wrapper of the trend-chart patch above.",
    from: "        </table>\n      )}",
    to: "        </table></div> // patched (hairline/patch.mjs): closes the wrapper above\n      )}",
  },
  {
    file: "combo-chart.tsx",
    why: "Same as trend-chart: its sr-only <table> (one row per day) ignores the 1px height and stretched the page (dashboard Overview).",
    from: '        <table className="sr-only">\n          <caption>\n            {title}: {fmt(total)} over {n} days',
    to: '        {/* patched (hairline/patch.mjs): a <table> ignores the 1px height of sr-only, so a div carries it. */}\n        <div className="sr-only"><table>\n          <caption>\n            {t("{title}: {total} over {n} days", { title, total: fmt(total), n: counted.length /* patched (hairline/patch.mjs) */ })}',
  },
  {
    file: "combo-chart.tsx",
    why: "Closes the wrapper of the combo-chart patch above.",
    from: "          </tbody>\n        </table>\n      </div>",
    to: "          </tbody>\n        </table></div>{/* patched (hairline/patch.mjs): closes the wrapper above */}\n      </div>",
  },
  {
    file: "tooltip.tsx",
    why: "One nowrap pill: a sentence (a device's certainty, a forecast change) ran as one very long line. Text now wraps at 16rem, and the corners are rounded-xl (a pill does not hold two lines), short labels included.",
    from: '            className="pointer-events-none fixed left-0 top-0 z-[60] flex items-center gap-2 whitespace-nowrap rounded-full bg-foreground px-2.5 py-1',
    to: '            // patched (hairline/patch.mjs): wraps at 16rem instead of one nowrap pill\n            className="pointer-events-none fixed left-0 top-0 z-[60] flex items-center gap-2 max-w-64 text-pretty rounded-xl bg-foreground px-2.5 py-1',
  },
  {
    file: "donut-chart.tsx",
    why: "A legend row carries a short mark after its label (the Overview: how far a device's share is trusted, as signal bars with a tooltip) and says it to screen readers.",
    from: "  /** Any CSS colour; slices without one take --chart-1 to --chart-5 in order. */\n  color?: string;\n}",
    to: "  /** Any CSS colour; slices without one take --chart-1 to --chart-5 in order. */\n  color?: string;\n  /** patched (hairline/patch.mjs): a short mark after the legend label, and what it says for the row's name. */\n  mark?: React.ReactNode;\n  markLabel?: string;\n}",
  },
  {
    file: "donut-chart.tsx",
    why: "Renders the slice's mark (above) in its legend row and adds its words to the row's name.",
    from: "{a.label}</span>\n",
    to: "{a.label}</span>\n                    {a.mark /* patched (hairline/patch.mjs) */}\n",
  },
  {
    file: "donut-chart.tsx",
    why: "The row's name says the mark too.",
    from: "aria-label={`${a.label}: ${fmt(a.amount)}",
    to: 'aria-label={`${a.label}${a.markLabel ? ` (${a.markLabel})` : ""}: ${fmt(a.amount)}',
  },
  {
    file: "compare-bars.tsx",
    why: "No header slot or unit: the Overview needs a Week/Month switch beside the title (as DonutChart's `action`) and kWh after each figure (Intl has no energy units).",
    from: "  onComparedChange?: (compared: boolean) => void;\n  format?: Intl.NumberFormatOptions;",
    to: '  onComparedChange?: (compared: boolean) => void;\n  /** Beside the title, e.g. a period switch (patched (hairline/patch.mjs)). */\n  action?: React.ReactNode;\n  /** After every figure, e.g. "kWh" (patched in by hairline/patch.mjs: Intl has no energy units). */\n  unit?: string;\n  format?: Intl.NumberFormatOptions;',
  },
  {
    file: "compare-bars.tsx",
    why: "Takes the `action` prop of the patch above.",
    from: '  onComparedChange,\n  format,\n  locales,\n  className = "",',
    to: '  onComparedChange,\n  action, // patched (hairline/patch.mjs)\n  unit, // patched (hairline/patch.mjs)\n  format,\n  locales,\n  className = "",',
  },
  {
    file: "compare-bars.tsx",
    why: "Renders the `action` prop of the patch above next to the title.",
    from: '          <p className="text-[12px] text-muted-foreground @md:text-[13px]">{title}</p>\n          <button',
    to: '          <div className="flex min-w-0 items-center gap-3">\n            {/* patched (hairline/patch.mjs): the title shares its row with the action */}\n            <p className="text-[12px] text-muted-foreground @md:text-[13px]">{title}</p>\n            {action}\n          </div>\n          <button',
  },
  {
    file: "compare-bars.tsx",
    why: "Readouts and the hidden table carry the unit.",
    from: "  const fmt = (v: number) => new Intl.NumberFormat(locale, format).format(v);",
    to: '  const fmt = (v: number) => new Intl.NumberFormat(locale, format).format(v) + (unit ? ` ${unit}` : ""); // patched (hairline/patch.mjs): the unit',
  },
  {
    file: "compare-bars.tsx",
    why: "The total carries the unit.",
    from: "<NumberRoll value={visible ? total : 0} format={format} locales={locale} duration={1000} />\n",
    to: '<NumberRoll value={visible ? total : 0} format={format} locales={locale} duration={1000} />\n            {/* patched (hairline/patch.mjs): the unit after the figure */}\n            {unit && <span className="ml-1 text-[13px] font-normal tracking-normal text-muted-foreground">{unit}</span>}\n',
  },
  {
    file: "compare-bars.tsx",
    why: "Switching periods (Week/Month on the Overview) jumped every bar: slots and fills now ease to their new place and height.",
    from: 'style={{ left: `${i * slotPct}%`, width: `${slotPct}%`, opacity: dim ? 0.55 : 1, transition: reduced ? "none" : `opacity 200ms ${EASE}` }}',
    to: 'style={{ left: `${i * slotPct}%`, width: `${slotPct}%`, opacity: dim ? 0.55 : 1, transition: /* patched (hairline/patch.mjs) */ reduced ? "none" : `opacity 200ms ${EASE}, left 560ms ${EASE}, width 560ms ${EASE}` }}',
  },
  {
    file: "compare-bars.tsx",
    why: "Switching periods (Week/Month on the Overview) jumped every bar: slots and fills now ease to their new place and height.",
    from: "style={{ height: Math.max(2, hp) }} />",
    to: 'style={{ height: Math.max(2, hp), transition: /* patched (hairline/patch.mjs) */ reduced ? "none" : `height 560ms ${EASE}` }} />',
  },
  {
    file: "compare-bars.tsx",
    why: "Switching periods (Week/Month on the Overview) jumped every bar: slots and fills now ease to their new place and height.",
    from: 'style={{ height: Math.max(2, hc), background: "var(--chart-1, var(--primary))" }}',
    to: 'style={{ height: Math.max(2, hc), background: "var(--chart-1, var(--primary))", transition: /* patched (hairline/patch.mjs) */ reduced ? "none" : `height 560ms ${EASE}` }}',
  },
  {
    file: "combo-chart.tsx",
    why: "Intl has no kWh or W unit: the Overview puts the unit right after each figure, not in the title.",
    from: "  series?: [string, string];\n",
    to: '  series?: [string, string];\n  /** After every figure, e.g. "kWh" (patched (hairline/patch.mjs): Intl has no energy units). */\n  unit?: string;\n',
  },
  {
    file: "combo-chart.tsx",
    why: "Takes the `unit` prop above.",
    from: '  series = ["Orders", "7-day average"],\n  format,',
    to: '  series = ["Orders", "7-day average"],\n  unit, // patched (hairline/patch.mjs)\n  format,',
  },
  {
    file: "combo-chart.tsx",
    why: "Readouts and the hidden table carry the unit.",
    from: "  const fmt = (v: number) => new Intl.NumberFormat(locales, { maximumFractionDigits: 0, ...format }).format(v);",
    to: '  const fmt = (v: number) => new Intl.NumberFormat(locales, { maximumFractionDigits: 0, ...format }).format(v) + (unit ? ` ${unit}` : ""); // patched (hairline/patch.mjs): the unit',
  },
  {
    file: "combo-chart.tsx",
    why: "The total carries the unit.",
    from: "                  duration={active !== null ? 600 : 1000}\n                />\n",
    to: '                  duration={active !== null ? 600 : 1000}\n                />\n                {/* patched (hairline/patch.mjs): the unit after the figure */}\n                {unit && <span className="ml-1 text-[13px] font-normal tracking-normal text-muted-foreground">{unit}</span>}\n',
  },
  {
    file: "combo-chart.tsx",
    why: "The average line carries the unit.",
    from: "<NumberRoll value={visible ? (active !== null ? average[active] : daily) : 0} format={whole} locales={locales} duration={700} />",
    to: '<NumberRoll value={visible ? (active !== null ? average[active] : daily) : 0} format={whole} locales={locales} duration={700} suffix={/* patched (hairline/patch.mjs) */ unit ? ` ${unit}` : ""} />',
  },
  {
    file: "combo-chart.tsx",
    why: "The tiles carry the unit.",
    from: "<NumberRoll value={visible ? t.value : 0} format={whole} locales={locales} duration={800} />",
    to: '<NumberRoll value={visible ? t.value : 0} format={whole} locales={locales} duration={800} suffix={/* patched (hairline/patch.mjs) */ unit ? ` ${unit}` : ""} />',
  },
  {
    file: "area-chart.tsx",
    why: "Intl has no kWh or W unit: Wappi's charts put the unit right after each figure, not in the title.",
    from: "  format?: Intl.NumberFormatOptions;\n  locales?: string | string[];\n}\n\nconst EASE",
    to: '  format?: Intl.NumberFormatOptions;\n  locales?: string | string[];\n  /** After every figure, e.g. "kWh" (patched (hairline/patch.mjs): Intl has no energy units). */\n  unit?: string;\n}\n\nconst EASE',
  },
  {
    file: "area-chart.tsx",
    why: "Takes the `unit` prop above.",
    from: '  format,\n  locales,\n  className = "",\n  ...props\n}: AreaChartProps) {',
    to: '  format,\n  locales,\n  unit, // patched (hairline/patch.mjs)\n  className = "",\n  ...props\n}: AreaChartProps) {',
  },
  {
    file: "area-chart.tsx",
    why: "Readouts and the hidden table carry the unit.",
    from: "  const fmt = (v: number) => new Intl.NumberFormat(locales, format).format(v);",
    to: '  const fmt = (v: number) => new Intl.NumberFormat(locales, format).format(v) + (unit ? ` ${unit}` : ""); // patched (hairline/patch.mjs): the unit',
  },
  {
    file: "area-chart.tsx",
    why: "The total carries the unit.",
    from: "<NumberRoll value={visible ? shownTotal : 0} format={format} locales={locales} duration={active !== null ? 600 : 1000} />",
    to: '<NumberRoll value={visible ? shownTotal : 0} format={format} locales={locales} duration={active !== null ? 600 : 1000} suffix={/* patched (hairline/patch.mjs) */ unit ? ` ${unit}` : ""} />',
  },
  {
    file: "area-chart.tsx",
    why: "The series tiles carry the unit.",
    from: "<NumberRoll value={visible && shown ? value : 0} format={format} locales={locales} duration={600} />",
    to: '<NumberRoll value={visible && shown ? value : 0} format={format} locales={locales} duration={600} suffix={/* patched (hairline/patch.mjs) */ unit ? ` ${unit}` : ""} />',
  },
  {
    file: "donut-chart.tsx",
    why: "Intl has no kWh or W unit: the Overview puts the unit right after each figure, not in the title.",
    from: "  centerLabel?: string;\n",
    to: '  centerLabel?: string;\n  /** After every figure, e.g. "kWh" (patched (hairline/patch.mjs): Intl has no energy units). */\n  unit?: string;\n',
  },
  {
    file: "donut-chart.tsx",
    why: "Takes the `unit` prop above.",
    from: '  centerLabel = "Total",\n  format,',
    to: '  centerLabel = "Total",\n  unit, // patched (hairline/patch.mjs)\n  format,',
  },
  {
    file: "donut-chart.tsx",
    why: "Legend labels carry the unit.",
    from: "format).format(n);",
    to: 'format).format(n) + (unit ? ` ${unit}` : ""); // patched (hairline/patch.mjs): the unit',
  },
  {
    file: "donut-chart.tsx",
    why: "The centre figure carries the unit.",
    from: "<NumberRoll value={visible ? (current ? current.amount : total) : 0} format={format} locales={locales} duration={900} />",
    to: '<NumberRoll value={visible ? (current ? current.amount : total) : 0} format={format} locales={locales} duration={900} />\n                {/* patched (hairline/patch.mjs): the unit after the figure */}\n                {unit && <span className="ml-1 text-[13px] font-normal tracking-normal text-muted-foreground">{unit}</span>}',
  },
  {
    file: "donut-chart.tsx",
    why: "Legend rows carry the unit.",
    from: "<NumberRoll value={visible ? a.amount : 0} format={format} locales={locales} duration={900} />",
    to: '<NumberRoll value={visible ? a.amount : 0} format={format} locales={locales} duration={900} suffix={/* patched (hairline/patch.mjs) */ unit ? ` ${unit}` : ""} />',
  },
  {
    file: "compare-bars.tsx",
    why: "With the action beside the title the header overflowed at narrow widths (Overview at 1100px): the compare chip wraps to its own line instead.",
    from: '<div className="flex items-center justify-between gap-3">\n          <div className="flex min-w-0 items-center gap-3">',
    to: '<div className={/* patched (hairline/patch.mjs): wraps when narrow */ "flex flex-wrap items-center justify-between gap-x-3 gap-y-2"}>\n          <div className="flex min-w-0 items-center gap-3">',
  },
  {
    file: "token-bucket.tsx",
    why: "A rate limit packs what is left on the right; a tariff tier reads the other way: the kWh used fill the tube from the left and the figure is what is left (the Overview's bill). A `fillUsed` prop does both.",
    from: "  color?: string;\n  locales?: string | string[];\n}",
    to: "  color?: string;\n  locales?: string | string[];\n  /** Tokens are what is used (pass it as `remaining`), packed from the left; the figure counts what is left (patched (hairline/patch.mjs)). */\n  fillUsed?: boolean;\n}",
  },
  {
    file: "token-bucket.tsx",
    why: "Takes the `fillUsed` prop of the patch above.",
    from: '  locales,\n  className = "",',
    to: '  locales,\n  fillUsed, // patched (hairline/patch.mjs)\n  className = "",',
  },
  {
    file: "token-bucket.tsx",
    why: 'With `fillUsed`, what is left is the limit less the tokens; it drives the figure, the meter text and the amber state. Kept to one decimal: kWh are fractional, and flooring showed "0 left" with 0.2 kWh to go.',
    from: "  const low = shown <= limit * 0.1;",
    to: "  const left = fillUsed ? Math.round(Math.max(0, limit - remaining) * 10) / 10 : shown; // patched (hairline/patch.mjs)\n  const low = left <= limit * 0.1;",
  },
  {
    file: "token-bucket.tsx",
    why: "The figure is what is left (see above).",
    from: "<NumberRoll value={shown} locales={locale} duration={600} />",
    to: "<NumberRoll value={left /* patched (hairline/patch.mjs) */} locales={locale} duration={600} />",
  },
  {
    file: "token-bucket.tsx",
    why: "The meter text is what is left (see above), translated via useHairlineText.",
    from: 'aria-valuetext={`${fmt(shown)} of ${fmt(limit)} ${unit} left${rate ? `, refills ${rate}` : ""}${waits ? `, ${fmt(waiting)} waiting` : ""}`}',
    to: 'aria-valuetext={/* patched (hairline/patch.mjs) */ t("{left} of {limit} {unit} left", { left: fmt(left), limit: fmt(limit), unit }) + (rate ? t(", refills {rate}", { rate }) : "") + (waits ? t(", {n} waiting", { n: fmt(waiting) }) : "")}',
  },
  {
    file: "token-bucket.tsx",
    why: "The engine carries `fillUsed` (see above) for the slot order below.",
    from: "  limit: number;\n  stack: HTMLSpanElement[];",
    to: "  limit: number;\n  fillUsed?: boolean; // patched (hairline/patch.mjs)\n  stack: HTMLSpanElement[];",
  },
  {
    file: "token-bucket.tsx",
    why: "With `fillUsed` the first token takes the leftmost slot, so the row fills from the left and new tokens slide in left to right, the way the tube is read (mirroring the tube made them slide right to left).",
    from: "  const x = (i: number) => left + (e.slots - 1 - i) * pitch + (pitch - tw) / 2;",
    to: "  const x = (i: number) => left + (e.fillUsed /* patched (hairline/patch.mjs) */ ? i : e.slots - 1 - i) * pitch + (pitch - tw) / 2;",
  },
  {
    file: "token-bucket.tsx",
    why: "Hands `fillUsed` to the engine when it is made, before its first layout.",
    from: "      engine.current = {\n        track: null,",
    to: "      engine.current = {\n        fillUsed, // patched (hairline/patch.mjs)\n        track: null,",
  },
  {
    file: "token-bucket.tsx",
    why: "The title row only takes small strings: the Overview's tier card needs the current and next price side by side, large, with an arrow between. A `header` node replaces the row; `title` still names the meter.",
    from: "  rateLabel?: string;",
    to: "  rateLabel?: string;\n  /** Replaces the title row (title, caption, rate) with your own node; `title` still names the meter (patched (hairline/patch.mjs)). */\n  header?: React.ReactNode;",
  },
  {
    file: "token-bucket.tsx",
    why: "Takes the `header` prop of the patch above.",
    from: "  rateLabel,\n  color = ",
    to: "  rateLabel,\n  header, // patched (hairline/patch.mjs)\n  color = ",
  },
  {
    file: "token-bucket.tsx",
    why: "Opens the swap of the title row for `header` (closed by the patch below).",
    from: '          <div className="flex items-start justify-between gap-3">\n            <div className="min-w-0">',
    to: '          {header ?? ( /* patched (hairline/patch.mjs): your own title row */\n          <div className="flex items-start justify-between gap-3">\n            <div className="min-w-0">',
  },
  {
    file: "token-bucket.tsx",
    why: "Closes the swap opened above.",
    from: '              </span>\n            </p>\n          </div>\n\n          <div\n            role="meter"',
    to: '              </span>\n            </p>\n          </div>\n          )}{/* patched (hairline/patch.mjs) */}\n\n          <div\n            role="meter"',
  },
  {
    file: "log-stream.tsx",
    why: "The clock read the local time on the server and in the browser: the server's timezone is UTC, so hydration mismatched the Activity tile. Both renders show UTC, then the visitor's timezone; with `timeZone` (feature patch below) both show that zone. The milliseconds come apart so narrow rows can drop them.",
    from: 'const pad = (n: number, w = 2) => String(n).padStart(w, "0");\nconst clock = (d: DateLike) => {\n  const t = new Date(toTime(d));\n  return `${pad(t.getHours())}:${pad(t.getMinutes())}:${pad(t.getSeconds())}.${pad(t.getMilliseconds(), 3)}`;\n};',
    to: 'const pad = (n: number, w = 2) => String(n).padStart(w, "0");\nconst clock = (d: DateLike, local: boolean, timeZone?: string) => { // patched (hairline/patch.mjs): in `timeZone`, else UTC until hydrated, then local\n  const t = new Date(toTime(d));\n  const [h, m, s] = local ? [t.getHours(), t.getMinutes(), t.getSeconds()] : [t.getUTCHours(), t.getUTCMinutes(), t.getUTCSeconds()];\n  const hms = timeZone ? t.toLocaleTimeString("en-GB", { timeZone, hourCycle: "h23" }) : `${pad(h)}:${pad(m)}:${pad(s)}`;\n  return [hms, `.${pad(t.getMilliseconds(), 3)}`] as const;\n};\n// The server and the hydrating render both show UTC, then the visitor\'s timezone takes over.\nconst subscribeNothing = () => () => {};\nconst useHydrated = () => React.useSyncExternalStore(subscribeNothing, () => true, () => false);',
  },
  {
    file: "log-stream.tsx",
    why: "The device log showed the browser's timezone, the rest of the app the home's: `timeZone` formats every row's time in the given IANA zone on the server and in the browser (feature patch).",
    from: "  /** Lines kept in memory while you're at the bottom. */\n  max?: number;\n",
    to: "  /** Lines kept in memory while you're at the bottom. */\n  max?: number;\n  /** IANA zone for the times, e.g. the home's; without it, the visitor's (patched (hairline/patch.mjs)). */\n  timeZone?: string;\n",
  },
  {
    file: "log-stream.tsx",
    why: "Takes the `timeZone` prop of the patch above.",
    from: "subscribe, loadEarlier, max = 1000",
    to: "subscribe, loadEarlier, timeZone /* patched (hairline/patch.mjs) */, max = 1000",
  },
  {
    file: "log-stream.tsx",
    why: "Hands `timeZone` to each row (see above).",
    from: "  reduced: boolean;\n  toggle: (id: string) => void;\n}",
    to: "  reduced: boolean;\n  toggle: (id: string) => void;\n  timeZone?: string; // patched (hairline/patch.mjs)\n}",
  },
  {
    file: "log-stream.tsx",
    why: "Hands `timeZone` to each row (see above); before the useHairlineText hook, which names this line.",
    from: "function Row({ line, open, query, enter, reduced, toggle }: RowProps) {",
    to: "function Row({ line, open, query, enter, reduced, toggle, timeZone /* patched (hairline/patch.mjs) */ }: RowProps) {",
  },
  {
    file: "log-stream.tsx",
    why: "Hands `timeZone` to each row (see above).",
    from: "reduced={reduced} toggle={toggle} />",
    to: "reduced={reduced} toggle={toggle} timeZone={timeZone} /* patched (hairline/patch.mjs) */ />",
  },
  {
    file: "log-stream.tsx",
    why: "Each row picks its clock after hydration, or in `timeZone` (see above).",
    from: "  const [copied, setCopied] = React.useState(false);\n  const has = Boolean(line.data && Object.keys(line.data).length);",
    to: "  const [copied, setCopied] = React.useState(false);\n  const hydrated = useHydrated();\n  const [time, ms] = clock(line.at, hydrated, timeZone); // patched (hairline/patch.mjs)\n  const has = Boolean(line.data && Object.keys(line.data).length);",
  },
  {
    file: "token-bucket.tsx",
    why: "Nothing can sit under the tube: the Overview's tier card labels the tube's ends with the tier's bounds and the next price. A `footer` node renders below the tube.",
    from: "  header?: React.ReactNode;\n",
    to: "  header?: React.ReactNode;\n  /** Renders under the tube, e.g. labels for its ends (patched (hairline/patch.mjs)). */\n  footer?: React.ReactNode;\n",
  },
  {
    file: "token-bucket.tsx",
    why: "Takes the `footer` prop of the patch above.",
    from: "  refillPerSecond = 0,\n",
    to: "  refillPerSecond = 0,\n  footer, // patched (hairline/patch.mjs)\n",
  },
  {
    file: "token-bucket.tsx",
    why: "Renders `footer` under the tube (see above).",
    from: '            <div ref={layerRef} className="absolute inset-0" />\n          </div>\n',
    to: '            <div ref={layerRef} className="absolute inset-0" />\n          </div>\n          {footer}{/* patched (hairline/patch.mjs) */}\n',
  },
  {
    file: "token-bucket.tsx",
    why: "The queue past the gate only opens for waiting requests, and they are announced as waiting: the Overview's tier card uses that compartment for the next tier. `ahead` opens it with hollow slots that are not requests.",
    from: "  waiting?: number;\n",
    to: "  waiting?: number;\n  /** Hollow slots past the gate that are not waiting requests, e.g. what comes next (patched (hairline/patch.mjs)). */\n  ahead?: number;\n",
  },
  {
    file: "token-bucket.tsx",
    why: "Takes the `ahead` prop of the patch above.",
    from: "  waiting = 0,\n",
    to: "  waiting = 0,\n  ahead = 0, // patched (hairline/patch.mjs)\n",
  },
  {
    file: "token-bucket.tsx",
    why: "The queue holds the waiting requests and the `ahead` slots (see above); only `waiting` reaches the text.",
    from: "    e.serve += Math.max(0, ringsBefore - waiting);\n    e.ringsWanted = Math.max(0, waiting);",
    to: "    e.serve += Math.max(0, ringsBefore - waiting - ahead); // patched (hairline/patch.mjs)\n    e.ringsWanted = Math.max(0, waiting + ahead);",
  },
  {
    file: "token-bucket.tsx",
    why: "Re-lays the queue when `ahead` changes (see above).",
    from: "  }, [remaining, limit, refillPerSecond, waiting, reduced, run]);",
    to: "  }, [remaining, limit, refillPerSecond, waiting, ahead, reduced, run]); // patched (hairline/patch.mjs)",
  },
  {
    file: "log-stream.tsx",
    why: "Narrow rows hid the time altogether; they now show it without the milliseconds.",
    from: '      <span aria-hidden="true" className={`absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full ${TICK[line.level]}`} />\n      <time dateTime={new Date(toTime(line.at)).toISOString()} className="hidden w-[6.6rem] shrink-0 text-muted-foreground tabular-nums @md:block">\n        {clock(line.at)}\n      </time>',
    to: '      <span aria-hidden="true" className={`absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full ${TICK[line.level]}`} />\n      {/* patched (hairline/patch.mjs): narrow rows show the time, without the milliseconds */}\n      <time dateTime={new Date(toTime(line.at)).toISOString()} className="w-[4.1rem] shrink-0 text-muted-foreground tabular-nums @md:w-[6.6rem]">\n        {time}\n        <span className="hidden @md:inline">{ms}</span>\n      </time>',
  },
  {
    file: "number-roll.tsx",
    why: "Each digit column is a 0-9 stack clipped only by clip-path, which hides it but still counts as scrollable overflow: a NumberRoll near the end of a page added a screen of empty scroll.",
    from: '<span className="relative inline-block [clip-path:inset(0)]">',
    to: '<span className={/* patched (hairline/patch.mjs): clip-path alone still counts as scroll overflow */ "relative inline-block overflow-clip [clip-path:inset(0)]"}>',
  },

  {
    file: "stepper-input.tsx",
    why: 'The number between − and + ignored the page\'s language: an amount read "₫1,400,000" beside Vietnamese figures ("1.400.000 ₫"). It takes `locales` and passes it to NumberRoll.',
    from: "  /** Format options passed to NumberRoll when not editing. */\n  format?: Intl.NumberFormatOptions;\n",
    to: "  /** Format options passed to NumberRoll when not editing. */\n  format?: Intl.NumberFormatOptions;\n  /** Locale(s) for the number (patched (hairline/patch.mjs)). */\n  locales?: string | string[];\n",
  },
  {
    file: "stepper-input.tsx",
    why: "Reads `locales` (see above).",
    from: '  unit,\n  format,\n  variant = "pill",',
    to: '  unit,\n  format,\n  locales, // patched (hairline/patch.mjs)\n  variant = "pill",',
  },
  {
    file: "stepper-input.tsx",
    why: "Passes `locales` to the number (see above).",
    from: "<NumberRoll value={currentVal} format={format} duration={260} />",
    to: "<NumberRoll value={currentVal} format={format} locales={/* patched (hairline/patch.mjs) */ locales} duration={260} />",
  },
  {
    file: "stepper-input.tsx",
    why: 'A typed amount went through parseFloat: "500.000" (half a million in Vietnamese) became 500, then rounded to the step, often 0. It is read in `locales` (src/lib/parse-number.ts).',
    from: 'import * as React from "react";\n',
    to: 'import * as React from "react";\nimport { editableNumber, parseNumber } from "../../lib/parse-number"; // patched (hairline/patch.mjs)\n',
  },
  {
    file: "stepper-input.tsx",
    why: "Reads the typed amount in `locales` (see above).",
    from: "    const parsed = parseFloat(editText);\n",
    to: "    const parsed = parseNumber(editText, locales); // patched (hairline/patch.mjs)\n",
  },
  {
    file: "stepper-input.tsx",
    why: "Re-reads with a changed `locales` (see above).",
    from: "  }, [currentVal, editText, updateVal]);",
    to: "  }, [currentVal, editText, updateVal, locales]); // patched (hairline/patch.mjs)",
  },
  {
    file: "stepper-input.tsx",
    why: 'The edit box was filled with String(value), "8.2", which Vietnamese reads as 82: opening the number and leaving it saved 10x. It is filled in `locales` (editableNumber, see above).',
    from: "React.useState(String(currentVal))",
    to: "React.useState(editableNumber(currentVal, locales) /* patched (hairline/patch.mjs) */)",
  },
  {
    file: "stepper-input.tsx",
    why: "Fills the edit box in `locales` (see above).",
    from: "} else {\n      setEditText(String(currentVal));",
    to: "} else {\n      setEditText(editableNumber(currentVal, locales) /* patched (hairline/patch.mjs) */);",
  },
  {
    file: "stepper-input.tsx",
    why: "Fills the edit box in `locales` (see above).",
    from: "setEditing(false);\n        setEditText(String(currentVal));",
    to: "setEditing(false);\n        setEditText(editableNumber(currentVal, locales) /* patched (hairline/patch.mjs) */);",
  },
  {
    file: "stepper-input.tsx",
    why: "Fills the edit box in `locales` (see above).",
    from: "setEditing(true);\n          setEditText(String(currentVal));",
    to: "setEditing(true);\n          setEditText(editableNumber(currentVal, locales) /* patched (hairline/patch.mjs) */);",
  },

  // Built-in English, translated (see TEXT above).
  imports("button.tsx"),
  hook(
    "button.tsx",
    "  const innerRef = React.useRef<HTMLButtonElement | null>(null);\n  const reduced = useReducedMotion();\n"
  ),
  text(
    "button.tsx",
    '  const idleLabel = typeof children === "string" ? children : DEFAULT_LABELS.idle;\n  const labels: Record<ActionStatus, string> = {\n    idle: statusLabels?.idle ?? idleLabel,\n    pending: statusLabels?.pending ?? DEFAULT_LABELS.pending,\n    success: statusLabels?.success ?? DEFAULT_LABELS.success,\n    error: statusLabels?.error ?? DEFAULT_LABELS.error,',
    '  const idleLabel = typeof children === "string" ? children : t(DEFAULT_LABELS.idle);\n  const labels: Record<ActionStatus, string> = {\n    idle: statusLabels?.idle ?? idleLabel,\n    pending: statusLabels?.pending ?? t(DEFAULT_LABELS.pending),\n    success: statusLabels?.success ?? t(DEFAULT_LABELS.success),\n    error: statusLabels?.error ?? t(DEFAULT_LABELS.error),'
  ),

  imports("skeleton.tsx"),
  // `t` is taken there (transition strings).
  text(
    "skeleton.tsx",
    'export function SkeletonSwap({ loading, fallback, children, label = "Loading", className = "" }: SkeletonSwapProps) {\n',
    'export function SkeletonSwap({ loading, fallback, children, label = "Loading", className = "" }: SkeletonSwapProps) {\n  const say = useHairlineText(); // patched (hairline/patch.mjs)\n'
  ),
  text(
    "skeleton.tsx",
    '<span className="sr-only" role="status">\n          {label}',
    '<span className="sr-only" role="status">\n          {say(label)}'
  ),

  imports("toast-stack.tsx"),
  hook(
    "toast-stack.tsx",
    "}) {\n  const ref = React.useRef<HTMLLIElement>(null);\n"
  ),
  text("toast-stack.tsx", 'aria-label="Dismiss"', 'aria-label={t("Dismiss")}'),
  hook(
    "toast-stack.tsx",
    'export function Toaster({ position = "bottom-right", visible = 3, hotkey = "t", gap = GAP, className = "", ...props }: ToasterProps) {\n'
  ),
  text(
    "toast-stack.tsx",
    'aria-label="Notifications (Alt+T)"',
    'aria-label={t("Notifications (Alt+T)")}'
  ),

  // `t` is taken there (typed text, timers).
  imports("date-picker.tsx"),
  text(
    "date-picker.tsx",
    "}: DatePickerProps) {\n",
    "}: DatePickerProps) {\n  const say = useHairlineText(); // patched (hairline/patch.mjs)\n"
  ),
  text(
    "date-picker.tsx",
    "placeholder={placeholder}",
    "placeholder={say(placeholder)}"
  ),
  text(
    "date-picker.tsx",
    'badInput ? "Couldn\'t read that date. Try “tomorrow” or “4 Nov”." : undefined',
    'badInput ? say("Couldn\'t read that date. Try “tomorrow” or “4 Nov”.") : undefined'
  ),
  text(
    "date-picker.tsx",
    'aria-label="Choose date"\n            aria-haspopup',
    'aria-label={say("Choose date")}\n            aria-haspopup'
  ),
  text(
    "date-picker.tsx",
    'role="dialog"\n            aria-label="Choose date"',
    'role="dialog"\n            aria-label={say("Choose date")}'
  ),
  text(
    "date-picker.tsx",
    'aria-label={n < 0 ? "Previous month" : "Next month"}',
    'aria-label={say(n < 0 ? "Previous month" : "Next month")}'
  ),
  text(
    "date-picker.tsx",
    "\n                Today\n",
    '\n                {say("Today")}\n'
  ),
  text(
    "date-picker.tsx",
    "\n                  Clear\n",
    '\n                  {say("Clear")}\n'
  ),

  // `t` is taken there (timers).
  imports("combobox.tsx"),
  text(
    "combobox.tsx",
    "  } = props;\n  const multiple = props.multiple === true;\n",
    "  } = props;\n  const say = useHairlineText(); // patched (hairline/patch.mjs)\n  const multiple = props.multiple === true;\n"
  ),
  text(
    "combobox.tsx",
    'placeholder = "Choose",\n    searchPlaceholder = "Search",',
    'placeholder = "Choose",\n    searchPlaceholder: ownSearchPlaceholder,'
  ),
  text(
    "combobox.tsx",
    '(q ? `No matches for “${q}”` : "Nothing to choose yet")',
    '(q ? say("No matches for “{q}”", { q }) : say("Nothing to choose yet"))'
  ),
  text(
    "combobox.tsx",
    "placeholder={searchPlaceholder}",
    'placeholder={ownSearchPlaceholder ?? say("Search")}'
  ),
  text("combobox.tsx", ': "none"}`;', ': say("none")}`;'),
  text(
    "combobox.tsx",
    "aria-label={`Search ${label.toLowerCase()}`}",
    'aria-label={say("Search {label}", { label: label.toLowerCase() })}'
  ),
  text(
    "combobox.tsx",
    "aria-label={`Clear ${label.toLowerCase()}`}",
    'aria-label={say("Clear {label}", { label: label.toLowerCase() })}'
  ),
  text(
    "combobox.tsx",
    "aria-label={`Remove ${o.label}`}",
    'aria-label={say("Remove {label}", { label: o.label })}'
  ),
  text(
    "combobox.tsx",
    "\n        Searching\n",
    '\n        {say("Searching")}\n'
  ),
  text(
    "combobox.tsx",
    'labels={{ idle: "Retry", pending: "Retrying" }}',
    'labels={{ idle: say("Retry"), pending: say("Retrying") }}'
  ),
  text(
    "combobox.tsx",
    '"Couldn’t load results."',
    'say("Couldn’t load results.")'
  ),
  text(
    "combobox.tsx",
    '`${pool.length} ${pool.length === 1 ? "result" : "results"}`',
    'say(pool.length === 1 ? "{n} result" : "{n} results", { n: pool.length })'
  ),
  text(
    "combobox.tsx",
    "setAnnounce(`${option.label} selected`);",
    'setAnnounce(say("{label} selected", { label: option.label }));'
  ),
  text(
    "combobox.tsx",
    "setNotice(`You can pick up to ${max}.`);",
    'setNotice(say("You can pick up to {max}.", { max: max! }));'
  ),
  text(
    "combobox.tsx",
    'setAnnounce(`${option.label} ${on ? "removed" : "added"}. ${next.length} selected.`);',
    'setAnnounce(say(on ? "{label} removed. {n} selected." : "{label} added. {n} selected.", { label: option.label, n: next.length }));'
  ),
  text(
    "combobox.tsx",
    "setAnnounce(`${option.label} removed. ${next.length} selected.`);",
    'setAnnounce(say("{label} removed. {n} selected.", { label: option.label, n: next.length }));'
  ),
  text(
    "combobox.tsx",
    'setAnnounce("Cleared");\n  };',
    'setAnnounce(say("Cleared"));\n  };'
  ),
  text(
    "combobox.tsx",
    'setAnnounce("Cleared");\n          ',
    'setAnnounce(say("Cleared"));\n          '
  ),
  text(
    "combobox.tsx",
    "\n          Selected\n",
    '\n          {say("Selected")}\n'
  ),
  text(
    "combobox.tsx",
    "`Creating “${q}”` : createLabel(q)",
    'say("Creating “{q}”", { q }) : createLabel(q)'
  ),
  text(
    "combobox.tsx",
    "(q: string) => `Create “${q}”`",
    '(q: string) => say("Create “{q}”", { q })'
  ),
  text(
    "combobox.tsx",
    '{max !== undefined && <span className="ml-1">of {max}</span>}',
    '{max !== undefined && <span className="ml-1">{say("of")} {max}</span>}'
  ),
  text(
    "combobox.tsx",
    '<span className="ml-1">selected</span>',
    '<span className="ml-1">{say("selected")}</span>'
  ),
  text(
    "combobox.tsx",
    "\n                      Clear\n",
    '\n                      {say("Clear")}\n'
  ),
  text(
    "combobox.tsx",
    "\n                  Done\n",
    '\n                  {say("Done")}\n'
  ),

  text(
    "settings-form.tsx",
    '<TextMorph>{shown === 1 ? "unsaved change" : "unsaved changes"}</TextMorph>',
    '<TextMorph>{t(shown === 1 ? "unsaved change" : "unsaved changes")}</TextMorph>'
  ),
  text(
    "settings-form.tsx",
    'aria-label="Unsaved changes"',
    'aria-label={t("Unsaved changes")}'
  ),
  imports("confirm-action.tsx"),
  text(
    "confirm-action.tsx",
    "  const reduced = useReducedMotion();\n  const [asking, setAsking]",
    "  const reduced = useReducedMotion();\n  const say = useHairlineText(); // patched (hairline/patch.mjs)\n  const [asking, setAsking]"
  ),
  text(
    "confirm-action.tsx",
    'labels={{ idle: "Confirm", pending: "Working", success: "Done", error: "Try again", ...labels }}',
    'labels={{ idle: say("Confirm"), pending: say("Working"), success: say("Done"), error: say("Try again"), ...labels }}'
  ),
  text(
    "confirm-action.tsx",
    'aria-label={asking ? "Cancel" : label}',
    'aria-label={asking ? say("Cancel") : label}'
  ),
  text(
    "stepper-input.tsx",
    'from "../../lib/parse-number"; // patched (hairline/patch.mjs)\n',
    'from "../../lib/parse-number"; // patched (hairline/patch.mjs)\nimport { useHairlineText } from "../hairline-text"; // patched (hairline/patch.mjs)\n'
  ),
  text(
    "stepper-input.tsx",
    "  const reduced = useReducedMotion();\n",
    "  const reduced = useReducedMotion();\n  const say = useHairlineText(); // patched (hairline/patch.mjs)\n"
  ),
  text(
    "stepper-input.tsx",
    "aria-label={`Decrease ${label}`}",
    'aria-label={say("Decrease {label}", { label })}'
  ),
  text(
    "stepper-input.tsx",
    "aria-label={`Increase ${label}`}",
    'aria-label={say("Increase {label}", { label })}'
  ),
  imports("progress.tsx"),
  text("progress.tsx", 'doneLabel = "Done", ', "doneLabel, "),
  text(
    "progress.tsx",
    "  const reduced = useInteractionReducedMotion();\n",
    "  const reduced = useInteractionReducedMotion();\n  const say = useHairlineText(); // patched (hairline/patch.mjs)\n"
  ),
  text(
    "progress.tsx",
    "{done ? doneLabel : label}",
    '{done ? (doneLabel ?? say("Done")) : label}'
  ),
  imports("trend-chart.tsx"),
  text(
    "trend-chart.tsx",
    "  const reduced = useReducedMotion();\n",
    "  const reduced = useReducedMotion();\n  const say = useHairlineText(); // patched (hairline/patch.mjs)\n"
  ),
  text(
    "trend-chart.tsx",
    'aria-label={`${label}. Arrow keys read each point${onZoom ? "; drag across the chart to zoom in" : ""}.`}',
    'aria-label={say(onZoom ? "{label}. Arrow keys read each point; drag across the chart to zoom in." : "{label}. Arrow keys read each point.", { label })}'
  ),
  text(
    "trend-chart.tsx",
    '<th scope="col">Period</th>',
    '<th scope="col">{say("Period")}</th>'
  ),
  text(
    "trend-chart.tsx",
    '<th scope="col">{unit ?? "Value"}</th>',
    '<th scope="col">{unit ?? say("Value")}</th>'
  ),
  imports("area-chart.tsx"),
  text(
    "area-chart.tsx",
    "  const reduced = useReducedMotion();\n",
    "  const reduced = useReducedMotion();\n  const say = useHairlineText(); // patched (hairline/patch.mjs)\n"
  ),
  text("area-chart.tsx", 'aria-label="Layout"', 'aria-label={say("Layout")}'),
  text("area-chart.tsx", "{l.label}\n", "{say(l.label)}\n"),
  text(
    "area-chart.tsx",
    "aria-label={`${title}. Use the arrow keys to read each point.`}",
    'aria-label={say("{label}. Arrow keys read each point.", { label: title })}'
  ),
  text(
    "area-chart.tsx",
    '<th scope="col">Point</th>',
    '<th scope="col">{say("Point")}</th>'
  ),

  imports("sheet.tsx"),
  hook("sheet.tsx", "}: SheetProps) {\n"),
  text("sheet.tsx", 'aria-label="Close"', 'aria-label={t("Close")}'),

  imports("dialog.tsx"),
  hook("dialog.tsx", "}: DialogProps) {\n"),
  text("dialog.tsx", 'aria-label="Close"', 'aria-label={t("Close")}'),

  imports("alert.tsx"),
  hook("alert.tsx", "}: AlertProps) {\n"),
  text("alert.tsx", 'aria-label="Dismiss"', 'aria-label={t("Dismiss")}'),

  imports("log-stream.tsx"),
  hook(
    "log-stream.tsx",
    "const Row = React.memo(function Row({ line, open, query, enter, reduced, toggle, timeZone /* patched (hairline/patch.mjs) */ }: RowProps) {\n"
  ),
  text(
    "log-stream.tsx",
    '<TextMorph>{copied ? "Copied" : "Copy"}</TextMorph>',
    '<TextMorph>{copied ? t("Copied") : t("Copy")}</TextMorph>'
  ),
  hook(
    "log-stream.tsx",
    'title = "Logs", className = "", ...props }: LogStreamProps) {\n'
  ),
  text(
    "log-stream.tsx",
    '      setAnnounce(waiting.length ? `Live. ${waiting.length} lines played in.` : "Live.");\n    } else setAnnounce("Paused. New lines are held.");',
    '      setAnnounce(waiting.length ? t("Live. {n} lines played in.", { n: waiting.length }) : t("Live."));\n    } else setAnnounce(t("Paused. New lines are held."));'
  ),
  text(
    "log-stream.tsx",
    '<TextMorph>{paused ? "Paused" : "Live"}</TextMorph>',
    '<TextMorph>{paused ? t("Paused") : t("Live")}</TextMorph>'
  ),
  text(
    "log-stream.tsx",
    "<NumberRoll value={held || 1} />\n                &nbsp;waiting",
    '<NumberRoll value={held || 1} />\n                &nbsp;{t("waiting")}'
  ),
  text(
    "log-stream.tsx",
    '<span className="sr-only">Search {title}</span>',
    '<span className="sr-only">{t("Search {title}", { title })}</span>'
  ),
  text("log-stream.tsx", 'placeholder="Search"', 'placeholder={t("Search")}'),
  text("log-stream.tsx", 'aria-label="Levels"', 'aria-label={t("Levels")}'),
  text(
    "log-stream.tsx",
    "                {NAMES[lv]}\n",
    "                {t(NAMES[lv])}\n"
  ),
  text(
    "log-stream.tsx",
    "aria-label={`${title}, newest at the bottom`}",
    'aria-label={t("{title}, newest at the bottom", { title })}'
  ),
  text(
    "log-stream.tsx",
    '{noMore ? "Start of the log" : loading ? "Loading earlier lines" : "Scroll up for earlier lines"}',
    '{noMore ? t("Start of the log") : loading ? t("Loading earlier lines") : t("Scroll up for earlier lines")}'
  ),
  text(
    "log-stream.tsx",
    '{lines.length ? "No lines match." : paused ? "Paused." : "Waiting for the first line…"}',
    '{lines.length ? t("No lines match.") : paused ? t("Paused.") : t("Waiting for the first line…")}'
  ),
  text(
    "log-stream.tsx",
    "<NumberRoll value={below || 1} />\n              &nbsp;new",
    '<NumberRoll value={below || 1} />\n              &nbsp;{t("new")}'
  ),

  imports("donut-chart.tsx"),
  hook("donut-chart.tsx", "}: DonutChartProps) {\n"),
  text(
    "donut-chart.tsx",
    '{total === 0 ? "No data" :',
    '{total === 0 ? t("No data") :'
  ),
  text("donut-chart.tsx", 'aria-label="Slices"', 'aria-label={t("Slices")}'),
  text("donut-chart.tsx", ': ", hidden"}`}', ': t(", hidden")}`}'),

  imports("usage-meter.tsx"),
  hook("usage-meter.tsx", "}: UsageMeterProps) {\n"),
  text(
    "usage-meter.tsx",
    "  const summary = out ? `No ${unit} left` : `${number.format(left)} of ${number.format(limit)} ${unit} left`;",
    '  const summary = out ? t("No {unit} left", { unit }) : t("{left} of {limit} {unit} left", { left: number.format(left), limit: number.format(limit), unit });'
  ),
  text(
    "usage-meter.tsx",
    'title={`${summary}${resets ? ` · resets ${resets}` : ""}`}',
    'title={resets ? t("{summary} · resets {date}", { summary, date: resets }) : summary}'
  ),
  text("usage-meter.tsx", "&nbsp;of&nbsp;", '&nbsp;{t("of")}&nbsp;'),
  text(
    "usage-meter.tsx",
    "<TextMorph>{out ? `No ${unit} left` : `${unit} left`}</TextMorph>",
    '<TextMorph>{out ? t("No {unit} left", { unit }) : t("{unit} left", { unit })}</TextMorph>'
  ),
  text(
    "usage-meter.tsx",
    '<TextMorph>{out ? `You’re out until ${resets ?? "the next reset"}.` : resets ? `Resets ${resets}` : ""}</TextMorph>',
    '<TextMorph>{out ? t("You’re out until {date}.", { date: resets ?? t("the next reset") }) : resets ? t("Resets {date}", { date: resets }) : ""}</TextMorph>'
  ),

  imports("token-bucket.tsx"),
  hook("token-bucket.tsx", "}: TokenBucketProps) {\n"),
  text(
    "token-bucket.tsx",
    "  const rate = rateLabel ?? rateText(refillPerSecond, fmt);",
    "  const rate = rateLabel ?? rateText(refillPerSecond, fmt, t);"
  ),
  text(
    "token-bucket.tsx",
    "<NumberRoll value={Math.max(0, waiting)} locales={locale} duration={700} /> waiting",
    '<NumberRoll value={Math.max(0, waiting)} locales={locale} duration={700} /> {t("waiting")}'
  ),
  text(
    "token-bucket.tsx",
    "<TextMorph>{`${unit} left`}</TextMorph>",
    '<TextMorph>{t("{unit} left", { unit })}</TextMorph>'
  ),
  text(
    "token-bucket.tsx",
    'function rateText(perSecond: number, fmt: (v: number) => string) {\n  if (!(perSecond > 0)) return "";\n  const near = (v: number) => Math.abs(v - Math.round(v)) < 0.01;\n  if (perSecond >= 1 && near(perSecond)) return `+${fmt(Math.round(perSecond))} a second`;\n  if (near(perSecond * 60)) return `+${fmt(Math.round(perSecond * 60))} a minute`;\n  if (perSecond < 1 && near(1 / perSecond)) return `+1 every ${fmt(Math.round(1 / perSecond))}s`;\n  return `+${fmt(Math.round(perSecond * 3600))} an hour`;',
    'function rateText(perSecond: number, fmt: (v: number) => string, t: ReturnType<typeof useHairlineText>) {\n  if (!(perSecond > 0)) return "";\n  const near = (v: number) => Math.abs(v - Math.round(v)) < 0.01;\n  if (perSecond >= 1 && near(perSecond)) return t("+{n} a second", { n: fmt(Math.round(perSecond)) });\n  if (near(perSecond * 60)) return t("+{n} a minute", { n: fmt(Math.round(perSecond * 60)) });\n  if (perSecond < 1 && near(1 / perSecond)) return t("+1 every {n}s", { n: fmt(Math.round(1 / perSecond)) });\n  return t("+{n} an hour", { n: fmt(Math.round(perSecond * 3600)) });'
  ),

  imports("theme-toggle.tsx"),
  hook("theme-toggle.tsx", "}: ThemeToggleProps) {\n"),
  text(
    "theme-toggle.tsx",
    '  const label = dark ? "Dark" : "Light";',
    '  const label = dark ? t("Dark") : t("Light");'
  ),
  text("theme-toggle.tsx", 'aria-label="Theme"', 'aria-label={t("Theme")}'),
  text("theme-toggle.tsx", "aria-label={o.label}", "aria-label={t(o.label)}"),
  text(
    "theme-toggle.tsx",
    'aria-label={variant === "pill" ? `${label} theme, switch to ${dark ? "light" : "dark"}` : `Switch to ${dark ? "light" : "dark"} theme`}',
    'aria-label={variant === "pill" ? (dark ? t("Dark theme, switch to light") : t("Light theme, switch to dark")) : dark ? t("Switch to light theme") : t("Switch to dark theme")}'
  ),

  imports("sparkline.tsx"),
  hook("sparkline.tsx", "}: SparklineProps) {\n"),
  text(
    "sparkline.tsx",
    '        {label}: start {values[0] ?? 0}, end {values[values.length - 1] ?? 0}, {isPositive ? "upward trend" : "downward trend"}.',
    '        {t(isPositive ? "{label}: start {start}, end {end}, upward trend." : "{label}: start {start}, end {end}, downward trend.", { label, start: values[0] ?? 0, end: values[values.length - 1] ?? 0 })}'
  ),

  imports("password-input.tsx"),
  hook("password-input.tsx", "}: PasswordInputProps) {\n"),
  text(
    "password-input.tsx",
    'hint={caps ? "Caps Lock is on" : hint}',
    'hint={caps ? t("Caps Lock is on") : hint}'
  ),
  text(
    "password-input.tsx",
    'aria-label={shown ? "Hide password" : "Show password"}',
    'aria-label={shown ? t("Hide password") : t("Show password")}'
  ),
  text(
    "password-input.tsx",
    '{score ? strengthLabels[score - 1] : " "}',
    '{score ? t(strengthLabels[score - 1]) : " "}'
  ),
  {
    file: "password-input.tsx",
    why: 'The strength word sat in a fixed 48px box: longer labels ("Trung bình") wrapped onto two lines.',
    from: "<span className={`w-12 text-right text-[12px] font-medium",
    to: "<span className={`w-16 whitespace-nowrap text-right text-[12px] font-medium",
  },

  imports("input.tsx"),
  hook("input.tsx", "}: InputProps) {\n"),
  text("input.tsx", 'aria-label="Clear"', 'aria-label={t("Clear")}'),

  imports("share-bar.tsx"),
  hook("share-bar.tsx", "}: ShareBarProps) {\n"),
  text(
    "share-bar.tsx",
    '<TextMorph>{open ? "Collapse" : "Breakdown"}</TextMorph>',
    '<TextMorph>{open ? t("Collapse") : t("Breakdown")}</TextMorph>'
  ),
  text("share-bar.tsx", '(caption ?? "Total")', '(caption ?? t("Total"))'),
  text(
    "share-bar.tsx",
    "aria-label={`${title} by share`}",
    'aria-label={t("{title} by share", { title })}'
  ),

  imports("avatar.tsx"),
  hook("avatar.tsx", "}: AvatarProps) {\n"),
  text(
    "avatar.tsx",
    "aria-label={status ? `${name}, ${status}` : name}",
    "aria-label={status ? `${name}, ${t(status)}` : name}"
  ),
  hook(
    "avatar.tsx",
    'export function AvatarGroup({ people, max = 4, size = "sm", className = "" }: AvatarGroupProps) {\n'
  ),
  text(
    "avatar.tsx",
    "aria-label={`${people.length} people`}",
    'aria-label={t("{n} people", { n: people.length })}'
  ),
  text(
    "avatar.tsx",
    "aria-label={`and ${rest} more`}",
    'aria-label={t("and {n} more", { n: rest })}'
  ),

  imports("compare-bars.tsx"),
  hook("compare-bars.tsx", "}: CompareBarsProps) {\n"),
  text(
    "compare-bars.tsx",
    "<TextMorph>{on ? `${currentLabel} against ${previousLabel.toLowerCase()}` : currentLabel}</TextMorph>",
    '<TextMorph>{on ? t("{current} against {previous}", { current: currentLabel, previous: previousLabel.toLowerCase() }) : currentLabel}</TextMorph>'
  ),
  text(
    "compare-bars.tsx",
    'aria-label={`${title}, ${currentLabel}${on ? ` against ${previousLabel}` : ""}. Use the arrow keys to read each bar.`}',
    'aria-label={t(on ? "{title}, {current} against {previous}. Use the arrow keys to read each bar." : "{title}, {current}. Use the arrow keys to read each bar.", { title, current: currentLabel, previous: previousLabel })}'
  ),
  text(
    "compare-bars.tsx",
    '<th scope="col">Day</th>',
    '<th scope="col">{t("Day")}</th>'
  ),

  imports("combo-chart.tsx"),
  hook("combo-chart.tsx", "}: ComboChartProps) {\n"),
  text(
    "combo-chart.tsx",
    "<TextMorph>{active !== null ? `${title} on ${name(active)}` : title}</TextMorph>",
    '<TextMorph>{active !== null ? t("{title} on {day}", { title, day: name(active) }) : title}</TextMorph>'
  ),
  text(
    "combo-chart.tsx",
    '<TextMorph>{active !== null ? `on the ${series[1].toLowerCase()}` : "a day on average"}</TextMorph>',
    '<TextMorph>{active !== null ? t("on the {line}", { line: series[1].toLowerCase() }) : t("a day on average")}</TextMorph>'
  ),
  text(
    "combo-chart.tsx",
    "aria-label={`${title}: ${series[0]} with the ${series[1].toLowerCase()}. Use the arrow keys to read each day.`}",
    'aria-label={t("{title}: {bars} with the {line}. Use the arrow keys to read each day.", { title, bars: series[0], line: series[1].toLowerCase() })}'
  ),
  text(
    "combo-chart.tsx",
    '            { label: "Best day", value: values[best] ?? 0, note: days[best]?.label },\n            { label: "Daily average", value: daily, note: `over ${n} days` },\n            { label: "Quietest day", value: values[quiet] ?? 0, note: days[quiet]?.label },',
    '            { label: t("Best day"), value: values[best] ?? 0, note: days[best]?.label },\n            { label: t("Daily average"), value: daily, note: t("over {n} days", { n: counted.length /* patched (hairline/patch.mjs) */ }) },\n            { label: t("Quietest day"), value: values[quiet] ?? 0, note: days[quiet]?.label },'
  ),
  text(
    "combo-chart.tsx",
    '<th scope="col">Day</th>',
    '<th scope="col">{t("Day")}</th>'
  ),

  imports("data-table.tsx"),
  hook("data-table.tsx", "function TableRowView<T>(p: RowProps<T>) {\n"),
  text(
    "data-table.tsx",
    "aria-label={`${col.header} for ${p.name}`}",
    'aria-label={t("{column} for {row}", { column: col.header, row: p.name })}'
  ),
  text(
    "data-table.tsx",
    "aria-label={`Select ${p.name}`}\n",
    'aria-label={t("Select {row}", { row: p.name })}\n'
  ),
  text(
    "data-table.tsx",
    "tabIndex={-1} aria-label={`Select ${p.name}`} aria-pressed",
    'tabIndex={-1} aria-label={t("Select {row}", { row: p.name })} aria-pressed'
  ),
  text(
    "data-table.tsx",
    'aria-label={`${p.isOpen ? "Close" : "Open"} ${p.name}`}',
    'aria-label={p.isOpen ? t("Close {row}", { row: p.name }) : t("Open {row}", { row: p.name })}'
  ),
  hook("data-table.tsx", "}: DataTableProps<T>) {\n"),
  text(
    "data-table.tsx",
    'say(`Sorted by ${col.header}, ${next.dir === "asc" ? "ascending" : "descending"}.`);',
    'say(t(next.dir === "asc" ? "Sorted by {column}, ascending." : "Sorted by {column}, descending.", { column: col.header }));'
  ),
  text(
    "data-table.tsx",
    "      say(`${next.size} selected.`);",
    '      say(t("{n} selected.", { n: next.size }));'
  ),
  text(
    "data-table.tsx",
    'say(`${next.size ? `${next.size} selected` : "Selection cleared"}.`);',
    'say(next.size ? t("{n} selected.", { n: next.size }) : t("Selection cleared."));'
  ),
  text(
    "data-table.tsx",
    'say(allState === "on" ? "Selection cleared." : `${allIds.length} selected.`);',
    'say(allState === "on" ? t("Selection cleared.") : t("{n} selected.", { n: allIds.length }));'
  ),
  text(
    "data-table.tsx",
    'say(`${ids.length} ${count(ids.length)} ${action.progress?.[1]?.toLowerCase() ?? "removed"}. Undo is available.`);',
    'say(t("{n} {noun} {done}. Undo is available.", { n: ids.length, noun: count(ids.length), done: action.progress?.[1]?.toLowerCase() ?? t("removed") }));'
  ),
  text(
    "data-table.tsx",
    'say(`${action.progress?.[1] ?? "Done"}: ',
    'say(`${action.progress?.[1] ?? t("Done")}: '
  ),
  text(
    "data-table.tsx",
    "say(`${action.label} failed.`);",
    'say(t("{action} failed.", { action: action.label }));'
  ),
  text(
    "data-table.tsx",
    "flash(`Couldn't ${u.action.label.toLowerCase()} ${u.ids.length} ${count(u.ids.length)}. They're back.`);\n      say(`${u.action.label} failed. The rows are back.`);",
    'flash(t("Couldn\'t {action} {n} {noun}. They\'re back.", { action: u.action.label.toLowerCase(), n: u.ids.length, noun: count(u.ids.length) }));\n      say(t("{action} failed. The rows are back.", { action: u.action.label }));'
  ),
  text(
    "data-table.tsx",
    "say(`Undone. ${undo.ids.length} ${count(undo.ids.length)} back.`);",
    'say(t("Undone. {n} {noun} back.", { n: undo.ids.length, noun: count(undo.ids.length) }));'
  ),
  text(
    "data-table.tsx",
    "say(`Saved ${col.header.toLowerCase()}.`);",
    'say(t("Saved {column}.", { column: col.header.toLowerCase() }));'
  ),
  text(
    "data-table.tsx",
    "flash(`Couldn't save ${col.header.toLowerCase()} for ${name(row)}.`);\n      say(`Couldn't save. ${col.header} is back to what it was.`);",
    'flash(t("Couldn\'t save {column} for {row}.", { column: col.header.toLowerCase(), row: name(row) }));\n      say(t("Couldn\'t save. {column} is back to what it was.", { column: col.header }));'
  ),
  text(
    "data-table.tsx",
    "say(`Page ${next + 1} of ${pages}.`);",
    'say(t("Page {page} of {pages}.", { page: next + 1, pages }));'
  ),
  text(
    "data-table.tsx",
    'say(`${open.has(id) ? "Closed" : "Opened"} ${name(row)}.`);',
    'say(t(open.has(id) ? "Closed {row}." : "Opened {row}.", { row: name(row) }));'
  ),
  text(
    "data-table.tsx",
    '    { value: "", label: "Unsorted" },\n    ...sortable.flatMap((c) => [\n      { value: `${c.key}:asc`, label: `${c.header}, ascending` },\n      { value: `${c.key}:desc`, label: `${c.header}, descending` },',
    '    { value: "", label: t("Unsorted") },\n    ...sortable.flatMap((c) => [\n      { value: `${c.key}:asc`, label: t("{column}, ascending", { column: c.header }) },\n      { value: `${c.key}:desc`, label: t("{column}, descending", { column: c.header }) },'
  ),
  text(
    "data-table.tsx",
    'aria-label="Clear search"',
    'aria-label={t("Clear search")}'
  ),
  text("data-table.tsx", 'label="Sort by"', 'label={t("Sort by")}'),
  text(
    "data-table.tsx",
    '{sortCol ? sortCol.header : "Sort"}',
    '{sortCol ? sortCol.header : t("Sort")}'
  ),
  text(
    "data-table.tsx",
    'aria-label="Clear selection" onClick',
    'aria-label={t("Clear selection")} onClick'
  ),
  text(
    "data-table.tsx",
    "<NumberRoll value={Math.max(1, selected.size)} /> selected",
    '<NumberRoll value={Math.max(1, selected.size)} /> {t("selected")}'
  ),
  text(
    "data-table.tsx",
    'success: a.progress?.[1] ?? "Done", error: "Try again" }}',
    'success: a.progress?.[1] ?? t("Done"), error: t("Try again") }}'
  ),
  text(
    "data-table.tsx",
    '{undo.action.progress?.[1]?.toLowerCase() ?? "removed"}',
    '{undo.action.progress?.[1]?.toLowerCase() ?? t("removed")}'
  ),
  text(
    "data-table.tsx",
    "font-medium hover:bg-accent ${FOCUS}`}>\n            Undo\n",
    'font-medium hover:bg-accent ${FOCUS}`}>\n            {t("Undo")}\n'
  ),
  text(
    "data-table.tsx",
    'aria-label={allState === "on" ? "Clear selection" : "Select all"}',
    'aria-label={allState === "on" ? t("Clear selection") : t("Select all")}'
  ),
  text("data-table.tsx", 'aria-label="Details"', 'aria-label={t("Details")}'),
  text(
    "data-table.tsx",
    "{q ? `No ${noun[1]} match “${query.trim()}”` : `No ${noun[1]} yet`}",
    '{q ? t("No {nouns} match “{query}”", { nouns: noun[1], query: query.trim() }) : t("No {nouns} yet", { nouns: noun[1] })}'
  ),
  text("data-table.tsx", "&nbsp;of&nbsp;", '&nbsp;{t("of")}&nbsp;'),
  text(
    "data-table.tsx",
    'aria-label="Previous page"',
    'aria-label={t("Previous page")}'
  ),
  text(
    "data-table.tsx",
    'aria-label="Next page"',
    'aria-label={t("Next page")}'
  ),
  {
    file: "usage-meter.tsx",
    why: 'UsageMeter formats its numbers and reset date in en-US only: the Vietnamese bill read "Đặt lại Nov 14". A `locales` prop (default en-US) does it in the page\'s language.',
    from: "  upgradeLabel?: string;\n}",
    to: "  upgradeLabel?: string;\n  /** Locale for the numbers and the reset date (patched (hairline/patch.mjs)). */\n  locales?: string | string[];\n}",
  },
  {
    file: "usage-meter.tsx",
    why: "Takes the `locales` prop of the patch above.",
    from: '  upgradeLabel = "Upgrade",\n',
    to: '  upgradeLabel = "Upgrade",\n  locales = "en-US", // patched (hairline/patch.mjs)\n',
  },
  {
    file: "usage-meter.tsx",
    why: "Formats the figures and the reset date in `locales` (see above); the module-level en-US formatter is shadowed.",
    from: '  const resets =\n    resetAt !== undefined ? new Date(resetAt).toLocaleDateString("en-US", {',
    to: "  const number = new Intl.NumberFormat(locales); // patched (hairline/patch.mjs)\n  const resets =\n    resetAt !== undefined ? new Date(resetAt).toLocaleDateString(locales, {",
  },
  {
    file: "usage-meter.tsx",
    why: "The rolling figures use `locales` too (see above).",
    from: '              <NumberRoll value={left} format={GROUPED} locales="en-US" duration={700} />\n              &nbsp;{t("of")}&nbsp;\n              <NumberRoll value={limit} format={GROUPED} locales="en-US" duration={700} />',
    to: '              <NumberRoll value={left} format={GROUPED} locales={locales /* patched (hairline/patch.mjs) */} duration={700} />\n              &nbsp;{t("of")}&nbsp;\n              <NumberRoll value={limit} format={GROUPED} locales={locales} duration={700} />',
  },
  imports("spending-ring.tsx"),
  hook("spending-ring.tsx", "}: SpendingRingProps) {\n"),
  text(
    "spending-ring.tsx",
    'note: noteFor(pointed.value, pointed.budget, `${Math.round(pointed.share * 100)}% of ${pointed.parent ? pointed.parent.label : "spending"}`) }',
    'note: noteFor(pointed.value, pointed.budget, pointed.parent ? t("{pct}% of {part}", { pct: Math.round(pointed.share * 100), part: pointed.parent.label }) : t("{pct}% of spending", { pct: Math.round(pointed.share * 100) })) }'
  ),
  text(
    "spending-ring.tsx",
    "note: noteFor(opened.value, opened.budget, `${Math.round((total ? opened.value / total : 0) * 100)}% of spending`) }",
    'note: noteFor(opened.value, opened.budget, t("{pct}% of spending", { pct: Math.round((total ? opened.value / total : 0) * 100) })) }'
  ),
  text(
    "spending-ring.tsx",
    "return value > budget ? { text: `${money(value - budget)} over budget`, over: true } : { text: `of ${money(budget)} budget`, over: false };",
    'return value > budget ? { text: t("{amount} over budget", { amount: money(value - budget) }), over: true } : { text: t("of {amount} budget", { amount: money(budget) }), over: false };'
  ),
  text(
    "spending-ring.tsx",
    'aria-label={row ? `${row.label}, ${money(row.value)}, ${Math.round(row.share * 100)}%${opens(row) ? ", opens its parts" : ""}` : undefined}',
    'aria-label={row ? `${row.label}, ${money(row.value)}, ${Math.round(row.share * 100)}%${opens(row) ? t(", opens its parts") : ""}` : undefined}'
  ),
  text(
    "spending-ring.tsx",
    '<ChevronLeft className="size-3.5" aria-hidden="true" />\n            All\n',
    '<ChevronLeft className="size-3.5" aria-hidden="true" />\n            {t("All")}\n'
  ),
  {
    file: "floating.ts",
    why: "Popovers, menus and tooltips copied the anchor's theme tokens once, on open, so switching light/dark with one open (the account menu holds the theme switch) left it in the old theme until it closed. When the anchor has the page's own theme the portal inherits it live and nothing is copied; only an anchor in a local theme scope (a light specimen on a dark page) still gets its tokens.",
    from: "  const style = getComputedStyle(anchor);\n  const vars: Record<string, string> = {};",
    to: "  const style = getComputedStyle(anchor);\n  // patched (hairline/patch.mjs): the page's own theme is inherited live, so it follows a theme switch while open.\n  const page = getComputedStyle(document.documentElement);\n  if (TOKENS.every((t) => style.getPropertyValue(t) === page.getPropertyValue(t))) return {};\n  const vars: Record<string, string> = {};",
  },
  {
    file: "spending-ring.tsx",
    why: 'With a category open, the legend starts with the same small "All" button as the ring\'s centre, where the hand already is after picking a row (feature patch).',
    from: '      {legend ? (\n        <ul className="w-full max-w-[320px]"',
    to: '      {legend ? (\n        <div className="flex w-full max-w-[320px] flex-col items-start gap-1">\n        {/* patched (hairline/patch.mjs): back to every category, above the list */}\n        {opened ? (\n          <button type="button" onClick={() => setOpen(null)} className={`flex h-7 cursor-pointer items-center gap-0.5 rounded-full border border-border pr-2.5 pl-1.5 text-[12px] font-medium text-foreground transition-colors duration-200 hover:bg-muted ${INTERACTION_FOCUS}`}>\n            <ChevronLeft className="size-3.5" aria-hidden="true" />\n            {t("All")}\n          </button>\n        ) : null}\n        <ul className="w-full"',
  },
  {
    file: "spending-ring.tsx",
    why: "Closes the wrapper of the patch above.",
    from: "        </ul>\n      ) : null}\n    </div>\n  );\n}\n\nexport default SpendingRing;",
    to: "        </ul>\n        </div>\n      ) : null}\n    </div>\n  );\n}\n\nexport default SpendingRing;",
  },

  imports("threshold-line.tsx"),
  hook("threshold-line.tsx", "}: ThresholdLineProps) {\n"),
  text(
    "threshold-line.tsx",
    '<TextMorph>{count === 1 ? "alert" : "alerts"}</TextMorph>',
    '<TextMorph>{t(count === 1 ? "alert" : "alerts")}</TextMorph>'
  ),
  text(
    "threshold-line.tsx",
    'aria-valuetext={`${fmt(current)}, ${count} ${count === 1 ? "alert" : "alerts"} ${period}`}',
    'aria-valuetext={`${fmt(current)}, ${count} ${t(count === 1 ? "alert" : "alerts")} ${period}`}'
  ),
  text(
    "threshold-line.tsx",
    '{label} at {fmt(current)}: {count} {count === 1 ? "alert" : "alerts"} {period}',
    '{t("{label} at {value}", { label, value: fmt(current) })}: {count} {t(count === 1 ? "alert" : "alerts")} {period}'
  ),

  {
    file: "revenue-chart.tsx",
    why: 'The change chip ignored `locales`: it read "8.2%" beside Vietnamese figures with a decimal comma (same bug as combo-chart).',
    from: '<NumberRoll value={visible ? Math.abs(change ?? lastChange) : 0} format={{ style: "percent", maximumFractionDigits: 1 }} duration={700} />',
    to: '<NumberRoll value={visible ? Math.abs(change ?? lastChange) : 0} format={{ style: "percent", maximumFractionDigits: 1 }} locales={/* patched (hairline/patch.mjs) */ locales} duration={700} />',
  },
  {
    file: "revenue-chart.tsx",
    why: "Same as trend-chart: its sr-only <table> (one row per month) ignores the 1px size and pushed the Statistics page 240px wider than a phone.",
    from: '        <table className="sr-only">\n          <caption>\n            {metric?.label}',
    to: '        {/* patched (hairline/patch.mjs): a <table> ignores the 1px size of sr-only, so a div carries it. */}\n        <div className="sr-only"><table>\n          <caption>\n            {metric?.label}',
  },
  {
    file: "revenue-chart.tsx",
    why: "Closes the wrapper of the revenue-chart patch above.",
    from: "          </tbody>\n        </table>\n",
    to: "          </tbody>\n        </table></div>{/* patched (hairline/patch.mjs): closes the wrapper above */}\n",
  },
  imports("revenue-chart.tsx"),
  hook("revenue-chart.tsx", "}: RevenueChartProps) {\n"),
  text(
    "revenue-chart.tsx",
    "(/^\\d/.test(label) ? `in ${label}` : label.toLowerCase())",
    '(/^\\d/.test(label) ? t("in {label}", { label }) : label.toLowerCase())'
  ),
  text(
    "revenue-chart.tsx",
    '<TextMorph>{active !== null ? `${metric?.label} in ${monthName(active)}` : (metric?.label ?? "")}</TextMorph>',
    '<TextMorph>{active !== null ? t("{metric} in {month}", { metric: metric?.label ?? "", month: monthName(active) }) : (metric?.label ?? "")}</TextMorph>'
  ),
  text(
    "revenue-chart.tsx",
    "{active !== null ? `in ${monthName(active)} ${/^\\d/.test(series[1]) ? series[1] : series[1].toLowerCase()}` : then(series[1])}",
    '{active !== null ? t("in {month} {series}", { month: monthName(active), series: /^\\d/.test(series[1]) ? series[1] : series[1].toLowerCase() }) : then(series[1])}'
  ),
  text(
    "revenue-chart.tsx",
    'aria-label="Measure"',
    'aria-label={t("Measure")}'
  ),
  text(
    "revenue-chart.tsx",
    'aria-label={`${metric?.label ?? ""}, ${series[0]} against ${series[1]}. Use the arrow keys to read each month.`}',
    'aria-label={t("{metric}, {current} against {previous}. Use the arrow keys to read each month.", { metric: metric?.label ?? "", current: series[0], previous: series[1] })}'
  ),
  text(
    "revenue-chart.tsx",
    '<th scope="col">Month</th>',
    '<th scope="col">{t("Month")}</th>'
  ),

  imports("settings-form.tsx"),
  hook(
    "settings-form.tsx",
    "function SavedMark({ status, reduced }: { status: ActionStatus; reduced: boolean }) {\n"
  ),
  text(
    "settings-form.tsx",
    "<TextMorph>{label}</TextMorph>",
    "<TextMorph>{t(label)}</TextMorph>"
  ),
  hook("settings-form.tsx", "}: SettingsFormProps) {\n"),
  text(
    "settings-form.tsx",
    'setBarNote(Object.keys(problems).length === 1 ? "One field needs a look." : `${Object.keys(problems).length} fields need a look.`);',
    'setBarNote(Object.keys(problems).length === 1 ? t("One field needs a look.") : t("{n} fields need a look.", { n: Object.keys(problems).length }));'
  ),
  text(
    "settings-form.tsx",
    'setAnnounce("Changes saved.");',
    'setAnnounce(t("Changes saved."));'
  ),
  text(
    "settings-form.tsx",
    'const why = message(e, "Your changes couldn\'t be saved.");',
    'const why = message(e, t("Your changes couldn\'t be saved."));'
  ),
  text(
    "settings-form.tsx",
    'setAnnounce("Changes discarded.");',
    'setAnnounce(t("Changes discarded."));'
  ),
  text(
    "settings-form.tsx",
    'bar === "success" ? "Changes saved" : barNote ?? `${shown} unsaved ${shown === 1 ? "change" : "changes"}`;',
    'bar === "success" ? t("Changes saved") : barNote ?? t(shown === 1 ? "{n} unsaved change" : "{n} unsaved changes", { n: shown });'
  ),
  text(
    "settings-form.tsx",
    "            >\n              Reset\n            </button>",
    '            >\n              {t("Reset")}\n            </button>'
  ),
  text(
    "settings-form.tsx",
    'labels={{ idle: "Save", pending: "Saving", success: "Saved", error: "Try again" }}',
    'labels={{ idle: t("Save"), pending: t("Saving"), success: t("Saved"), error: t("Try again") }}'
  ),

  {
    file: "log-stream.tsx",
    why: "No visible heading (title only names it for screen readers): the Overview's device log sat beside titled cards with none. A `header` node shows above the toolbar (feature patch).",
    from: "  height?: number | string;\n  title?: string;\n}",
    to: "  height?: number | string;\n  title?: string;\n  /** Shown above the toolbar, e.g. the title and a line under it (patched (hairline/patch.mjs)). */\n  header?: React.ReactNode;\n}",
  },
  {
    file: "log-stream.tsx",
    why: "Takes the `header` prop of the patch above.",
    // Before `title`, so the useHairlineText hook's line above (title … LogStreamProps) stays as it was.
    from: 'max = 1000, height = 420, title = "Logs",',
    to: 'max = 1000, height = 420, header /* patched (hairline/patch.mjs) */, title = "Logs",',
  },
  {
    file: "log-stream.tsx",
    why: "Renders the `header` prop of the patch above.",
    from: '      {...props}\n    >\n      <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2.5 @md:px-4">',
    to: '      {...props}\n    >\n      {/* patched (hairline/patch.mjs): the header above the toolbar */}\n      {header && <div className="px-4 pt-4 @md:px-5 @md:pt-5">{header}</div>}\n      <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2.5 @md:px-4">',
  },
  {
    file: "data-table.tsx",
    why: "Rows that lead somewhere (the Devices page opens a device) are clicked as a whole, with a hover fill, and Enter opens them too; renderDetail only opens a panel and a link in a cell is a small target (feature patch).",
    from: "  renderDetail?: (row: T) => React.ReactNode;\n  pageSize?: number;",
    to: "  renderDetail?: (row: T) => React.ReactNode;\n  /** Clicking a row (or Enter on it) calls this, e.g. to open the record's page (patched (hairline/patch.mjs)). */\n  onRowClick?: (row: T) => void;\n  pageSize?: number;",
  },
  {
    file: "data-table.tsx",
    why: "Row actions carry `onRowClick` (patch above).",
    from: "  detail: (row: T) => React.ReactNode;\n};",
    to: "  detail: (row: T) => React.ReactNode;\n  open: (row: T) => void; // patched (hairline/patch.mjs): onRowClick\n};",
  },
  {
    file: "data-table.tsx",
    why: "A column can give the narrow card its own content: the card is a <button>, so a cell holding a link (the device name) renders plain there instead of nesting interactive content.",
    from: '  card?: "title" | "subtitle" | "trailing" | "hidden";\n}',
    to: '  card?: "title" | "subtitle" | "trailing" | "hidden";\n  /** The cell as the narrow card shows it, when it differs (patched (hairline/patch.mjs)). */\n  cardCell?: (row: T) => React.ReactNode;\n}',
  },
  {
    file: "data-table.tsx",
    why: "The card's title takes `cardCell` (patch above).",
    from: '<span className="block truncate text-[13.5px] font-medium">{cellText(title, row)}</span>',
    to: '<span className="block truncate text-[13.5px] font-medium">{title.cardCell ? title.cardCell(row) : cellText(title, row) /* patched (hairline/patch.mjs) */}</span>',
  },
  {
    file: "data-table.tsx",
    why: "Rows know whether they are clickable (patch above).",
    from: "  hasDetail: boolean;\n",
    to: "  hasDetail: boolean;\n  clickable: boolean; // patched (hairline/patch.mjs): onRowClick\n",
  },
  {
    file: "data-table.tsx",
    why: "Takes `onRowClick` (patch above).",
    from: "  renderDetail,\n  pageSize = 10,",
    to: "  renderDetail,\n  onRowClick, // patched (hairline/patch.mjs)\n  pageSize = 10,",
  },
  {
    file: "data-table.tsx",
    why: "Wires `onRowClick` into the row actions (patch above).",
    from: "    detail: (row) => renderDetail?.(row),\n  });",
    to: "    detail: (row) => renderDetail?.(row),\n    open: (row) => onRowClick?.(row), // patched (hairline/patch.mjs)\n  });",
  },
  {
    file: "data-table.tsx",
    why: "Wires `onRowClick` into the row actions (patch above).",
    from: "detail: (row) => renderDetail?.(row) };",
    to: "detail: (row) => renderDetail?.(row), open: (row) => onRowClick?.(row) /* patched (hairline/patch.mjs) */ };",
  },
  {
    file: "data-table.tsx",
    why: "Enter on a row opens it (patch above).",
    from: "        else if (renderDetail) toggleOpen(c.id, row);\n",
    to: "        else if (renderDetail) toggleOpen(c.id, row);\n        else onRowClick?.(row); // patched (hairline/patch.mjs)\n",
  },
  {
    file: "data-table.tsx",
    why: "Tells each row whether it is clickable (patch above).",
    from: "hasDetail={!!renderDetail}",
    to: "hasDetail={!!renderDetail} clickable={!!onRowClick} /* patched (hairline/patch.mjs) */",
  },
  {
    file: "data-table.tsx",
    why: "A clickable row opens on click and fills on hover; its inline background would hide the hover (patch above).",
    from: '      className={`relative border-b border-border transition-colors duration-200 last:border-b-0 ${CELL_FOCUS}`}\n      style={{ background: p.isSelected ? "color-mix(in oklab, var(--primary) 5%, var(--background))" : "var(--background)" }}',
    to: '      onClick={() => p.clickable && a.current.open(row)} // patched (hairline/patch.mjs)\n      className={`relative border-b border-border transition-colors duration-200 last:border-b-0 ${p.clickable ? "cursor-pointer hover:bg-accent" : ""} ${CELL_FOCUS}`}\n      style={{ background: p.isSelected ? "color-mix(in oklab, var(--primary) 5%, var(--background))" : p.clickable ? undefined : "var(--background)" }}',
  },
  {
    file: "data-table.tsx",
    why: "The narrow card opens the row too (patch above).",
    from: "          disabled={!p.hasDetail}\n          onClick={() => p.hasDetail && a.current.toggleOpen(id, row)}",
    to: "          disabled={!p.hasDetail && !p.clickable}\n          onClick={() => (p.hasDetail ? a.current.toggleOpen(id, row) : p.clickable && a.current.open(row))} // patched (hairline/patch.mjs)",
  },

  imports("chat-history.tsx"),
  {
    file: "chat-history.tsx",
    why: 'Groups older than 30 days were named by month in English ("October") whatever the app language.',
    from: "function bucket(date: Date, today: number) {",
    to: 'function bucket(date: Date, today: number, locale = "en-US") { // patched (hairline/patch.mjs)',
  },
  {
    file: "chat-history.tsx",
    why: "The month name follows the locale passed in (above).",
    from: 'return date.toLocaleDateString("en-US", {',
    to: "return date.toLocaleDateString(locale, {",
  },
  {
    file: "chat-history.tsx",
    why: 'The locale comes from the text dictionary: t("en-US") is the BCP 47 tag of the app language.',
    from: "bucket(new Date(chat.updatedAt), today)",
    to: 'bucket(new Date(chat.updatedAt), today, t("en-US") /* patched (hairline/patch.mjs) */)',
  },
  {
    file: "chat-history.tsx",
    why: "A delete waits out its undo window; the unmount cleanup cleared it, so leaving the page (or closing the history sheet) within it dropped the delete and the chat came back. Leaving now commits it: on unmount and on pagehide (a reload or a closed tab).",
    from: "  React.useEffect(() => {\n    const all = timers.current;\n    return () => all.forEach((t) => window.clearTimeout(t));\n  }, []);\n",
    to: '  // patched (hairline/patch.mjs): leaving commits the deletes still pending; clearing them brought the chats back.\n  // pagehide also fires into the bfcache: a page restored from it has already sent its pending deletes.\n  const flush = React.useEffectEvent(() => {\n    timers.current.forEach((t, id) => {\n      window.clearTimeout(t);\n      onDelete?.(id);\n    });\n    timers.current.clear();\n  });\n  React.useEffect(() => {\n    const hide = () => flush();\n    window.addEventListener("pagehide", hide);\n    return () => {\n      window.removeEventListener("pagehide", hide);\n      flush();\n    };\n  }, []);\n',
  },
  {
    file: "chat-history.tsx",
    why: "The row's fold (after the undo window) stays pending until onDelete runs, so leaving during it commits the delete too (patch above).",
    from: "      window.setTimeout(() => {\n        timers.current.delete(id);\n        setGone((g) => new Set(g).add(id));\n        // Let the row fold away before the parent drops it.\n        window.setTimeout(() => onDelete?.(id), reduced ? 0 : 360);\n      }, undoWindow)",
    to: "      window.setTimeout(() => {\n        setGone((g) => new Set(g).add(id));\n        // Let the row fold away before the parent drops it (still pending: leaving commits it). patched (hairline/patch.mjs)\n        timers.current.set(\n          id,\n          window.setTimeout(() => {\n            timers.current.delete(id);\n            onDelete?.(id);\n          }, reduced ? 0 : 360)\n        );\n      }, undoWindow)",
  },
  {
    file: "chat-history.tsx",
    why: "Undo ends with the undo window: a folding row is already on its way out (its timer is the fold's now, patch above).",
    from: "  const undo = (id: string) => {\n    window.clearTimeout",
    to: "  const undo = (id: string) => {\n    if (gone.has(id)) return; // patched (hairline/patch.mjs)\n    window.clearTimeout",
  },
  hook("chat-history.tsx", "  onUndo: () => void;\n}) {\n"),
  text(
    "chat-history.tsx",
    "<span className={SHIMMER}>New chat</span>",
    '<span className={SHIMMER}>{t("New chat")}</span>'
  ),
  text(
    "chat-history.tsx",
    "aria-label={chat.pinned ? `Unpin ${chat.title}` : `Pin ${chat.title}`}",
    'aria-label={t(chat.pinned ? "Unpin {title}" : "Pin {title}", { title: chat.title ?? "" })}'
  ),
  text(
    "chat-history.tsx",
    "aria-label={`Rename ${chat.title}`}",
    'aria-label={t("Rename {title}", { title: chat.title ?? "" })}'
  ),
  text(
    "chat-history.tsx",
    "aria-label={`Delete ${chat.title}`}",
    'aria-label={t("Delete {title}", { title: chat.title ?? "" })}'
  ),
  text(
    "chat-history.tsx",
    'aria-label="Chat title"',
    'aria-label={t("Chat title")}'
  ),
  text(
    "chat-history.tsx",
    'aria-label="Save title"',
    'aria-label={t("Save title")}'
  ),
  text(
    "chat-history.tsx",
    '{deleted ? "Chat deleted" : ""}',
    '{deleted ? t("Chat deleted") : ""}'
  ),
  text(
    "chat-history.tsx",
    "hover:decoration-foreground ${FOCUS}`}>\n          Undo\n",
    'hover:decoration-foreground ${FOCUS}`}>\n          {t("Undo")}\n'
  ),
  hook("chat-history.tsx", "}: ChatHistoryProps) {\n"),
  text(
    "chat-history.tsx",
    '<nav aria-label="Chat history"',
    '<nav aria-label={t("Chat history")}'
  ),
  text(
    "chat-history.tsx",
    'placeholder="Search chats"\n                aria-label="Search chats"',
    'placeholder={t("Search chats")}\n                aria-label={t("Search chats")}'
  ),
  text(
    "chat-history.tsx",
    'aria-label="Clear search"',
    'aria-label={t("Clear search")}'
  ),
  text(
    "chat-history.tsx",
    'aria-label="New chat"',
    'aria-label={t("New chat")}'
  ),
  text(
    "chat-history.tsx",
    '{q ? `No chats match “${query.trim()}”` : "No chats yet"}',
    '{q ? t("No chats match “{query}”", { query: query.trim() }) : t("No chats yet")}'
  ),
  // The group names stay English keys (the "Pinned" sort reads them); only what is shown is translated.
  text(
    "chat-history.tsx",
    '<section key={name} aria-label={name} className="pb-2">\n            <h3 className="px-3 pb-1 pt-2 text-[11.5px] font-medium text-muted-foreground">{name}</h3>',
    '<section key={name} aria-label={t(name)} className="pb-2">\n            <h3 className="px-3 pb-1 pt-2 text-[11.5px] font-medium text-muted-foreground">{t(name)}</h3>'
  ),

  imports("chat-scroll.tsx"),
  hook("chat-scroll.tsx", "}: ChatScrollProps) {\n"),
  text(
    "chat-scroll.tsx",
    'aria-label="Conversation"',
    'aria-label={t("Conversation")}'
  ),
  text(
    "chat-scroll.tsx",
    'aria-label={unread ? `${streaming ? "Still writing" : "New reply"} below. Jump to latest` : "Jump to latest"}',
    'aria-label={unread ? t(streaming ? "Still writing below. Jump to latest" : "New reply below. Jump to latest") : t("Jump to latest")}'
  ),
  text(
    "chat-scroll.tsx",
    '<TextMorph>{streaming ? "Writing" : "New reply"}</TextMorph>',
    '<TextMorph>{streaming ? t("Writing") : t("New reply")}</TextMorph>'
  ),

  // New content only counts as unread when it lands below the viewport: the distance to the bottom grew. A virtualized list
  // re-measuring rows changes the total height while the person scrolls up, which used to raise a false "New reply".
  {
    file: "chat-scroll.tsx",
    why: "A virtualized list re-measuring its rows resized the content while scrolled up and showed a false New reply.",
    from: "  const [unread, setUnread] = React.useState(false);\n",
    to: "  const [unread, setUnread] = React.useState(false);\n  const lastDistance = React.useRef(0); // patched (hairline/patch.mjs)\n",
  },
  {
    file: "chat-scroll.tsx",
    why: "Unread only when the distance to the bottom grew since the last look.",
    from: "      } else if (distance() > threshold) {\n        setUnread(true);\n        setAway(true);\n      }",
    to: "      } else if (distance() > threshold) {\n        if (distance() > lastDistance.current) setUnread(true); // patched (hairline/patch.mjs)\n        lastDistance.current = distance(); // patched (hairline/patch.mjs)\n        setAway(true);\n      }",
  },
  {
    file: "chat-scroll.tsx",
    why: "Scrolling by the person moves the distance the resize check compares with.",
    from: "    lastTop.current = top;\n    if (userUp) {",
    to: "    lastTop.current = top;\n    lastDistance.current = d; // patched (hairline/patch.mjs)\n    if (userUp) {",
  },
  {
    file: "chat-scroll.tsx",
    why: "The scrollbar of the Wappi panel was the wide default; slim and muted like the one in ChatHistory (the scroller is the inner div, so a class on the wrapper never reached it).",
    from: '        className="h-full overflow-y-auto overscroll-contain outline-none',
    to: '        /* patched (hairline/patch.mjs) */\n        className="[scrollbar-color:var(--border)_transparent] [scrollbar-width:thin] h-full overflow-y-auto overscroll-contain outline-none',
  },
  imports("streaming-answer.tsx"),
  hook(
    "streaming-answer.tsx",
    'export function StreamingText({ content = [], status = "done", onRetry, children, className = "", ...props }: StreamingTextProps) {\n'
  ),
  text(
    "streaming-answer.tsx",
    'animate-[ui-fade-in_300ms_ease-out_both]">Stopped</p>',
    'animate-[ui-fade-in_300ms_ease-out_both]">{t("Stopped")}</p>'
  ),
  text(
    "streaming-answer.tsx",
    "          The answer was interrupted.\n",
    '          {t("The answer was interrupted.")}\n'
  ),
  text(
    "streaming-answer.tsx",
    "              Retry\n",
    '              {t("Retry")}\n'
  ),
  hook("streaming-answer.tsx", "}: AnswerActionsProps) {\n"),
  text(
    "streaming-answer.tsx",
    '{sources.length === 1 ? "source" : "sources"}',
    '{sources.length === 1 ? t("source") : t("sources")}'
  ),
  text(
    "streaming-answer.tsx",
    'label="Copy answer"',
    'label={t("Copy answer")}'
  ),
  text("streaming-answer.tsx", 'label="Regenerate"', 'label={t("Regenerate")}'),
  text("streaming-answer.tsx", 'label="Helpful"', 'label={t("Helpful")}'),
  text(
    "streaming-answer.tsx",
    'label="Not helpful"',
    'label={t("Not helpful")}'
  ),
  text(
    "streaming-answer.tsx",
    '{copied ? "Copied" : ""}',
    '{copied ? t("Copied") : ""}'
  ),
  hook(
    "streaming-answer.tsx",
    'export function FollowUps({ items, onSelect, label = "Follow-ups", className = "", ...props }: FollowUpsProps) {\n'
  ),
  text(
    "streaming-answer.tsx",
    'text-muted-foreground">{label}</p>',
    'text-muted-foreground">{t(label)}</p>'
  ),

  imports("thinking-trace.tsx"),
  hook("thinking-trace.tsx", "}: ThinkingTraceProps) {\n"),
  text(
    "thinking-trace.tsx",
    '      ? "Couldn’t finish"\n      : status === "cancelled"\n        ? "Stopped"\n        : variant === "search"\n          ? "Searched the web"\n          : variant === "tools"\n            ? `Ran ${steps.length} ${steps.length === 1 ? "tool" : "tools"}`\n            : timed\n              ? "Thought for"\n              : "Thought it through";',
    '      ? t("Couldn’t finish")\n      : status === "cancelled"\n        ? t("Stopped")\n        : variant === "search"\n          ? t("Searched the web")\n          : variant === "tools"\n            ? t(steps.length === 1 ? "Ran {n} tool" : "Ran {n} tools", { n: steps.length })\n            : timed\n              ? t("Thought for")\n              : t("Thought it through");'
  ),
  text(
    "thinking-trace.tsx",
    "(label ?? RUNNING_LABEL[variant])",
    "(label ?? t(RUNNING_LABEL[variant]))"
  ),
  text(
    "thinking-trace.tsx",
    ">+{more} more</li>",
    '>{t("+{n} more", { n: more })}</li>'
  ),

  imports("thinking-indicator.tsx"),
  hook("thinking-indicator.tsx", "}: ThinkingIndicatorProps) {\n"),
  text(
    "thinking-indicator.tsx",
    'const text = running ? label : (doneLabel ?? (elapsed !== undefined ? "Done in" : "Done"));',
    'const text = running ? t(label) : (doneLabel ?? (elapsed !== undefined ? t("Done in") : t("Done")));'
  ),
  text(
    "thinking-indicator.tsx",
    "{running ? label : showTime",
    "{running ? t(label) : showTime"
  ),

  imports("tool-call.tsx"),
  hook("tool-call.tsx", "}: ToolCallProps) {\n"),
  text(
    "tool-call.tsx",
    '<TextMorph>{showTime ? "" : LABELS[status]}</TextMorph>',
    '<TextMorph>{showTime ? "" : t(LABELS[status])}</TextMorph>'
  ),
  text("tool-call.tsx", "<Label>Input</Label>", '<Label>{t("Input")}</Label>'),
  text(
    "tool-call.tsx",
    "<Label>Output</Label>",
    '<Label>{t("Output")}</Label>'
  ),
  text(
    "tool-call.tsx",
    "                    Retry\n",
    '                    {t("Retry")}\n'
  ),

  imports("plan.tsx"),
  hook("plan.tsx", "}: PlanProps) {\n"),
  text(
    "plan.tsx",
    'text-foreground">{title}</span>',
    'text-foreground">{t(title)}</span>'
  ),
  text("plan.tsx", "&nbsp;of&nbsp;", '&nbsp;{t("of")}&nbsp;'),
  text(
    "plan.tsx",
    'whitespace-nowrap">&nbsp;done</span>',
    'whitespace-nowrap">&nbsp;{t("done")}</span>'
  ),
  text(
    "plan.tsx",
    "{settled ? `${done} of ${tasks.length} done` : `${done} of ${tasks.length}`}",
    '{t(settled ? "{done} of {total} done" : "{done} of {total}", { done, total: tasks.length })}'
  ),
  text("plan.tsx", "<ol aria-label={title}", "<ol aria-label={t(title)}"),
  text(
    "plan.tsx",
    '<span className="sr-only">, {STATUS_TEXT[task.status]}</span>',
    '<span className="sr-only">, {t(STATUS_TEXT[task.status])}</span>'
  ),

  imports("approval-card.tsx"),
  hook("approval-card.tsx", "}: ApprovalCardProps) {\n"),
  text(
    "approval-card.tsx",
    "aria-label={decided ? `${LABELS[current]}: ${title}` : `Approval needed: ${title}`}",
    'aria-label={decided ? `${t(LABELS[current])}: ${title}` : t("Approval needed: {title}", { title })}'
  ),
  text(
    "approval-card.tsx",
    "<TextMorph>{LABELS[current]}</TextMorph>",
    "<TextMorph>{t(LABELS[current])}</TextMorph>"
  ),
  text(
    "approval-card.tsx",
    '<span className="sr-only">Time left: </span>',
    '<span className="sr-only">{t("Time left: ")}</span>'
  ),
  text(
    "approval-card.tsx",
    "                {denyLabel}\n",
    "                {t(denyLabel)}\n"
  ),
  text(
    "approval-card.tsx",
    "                {approveLabel}\n",
    "                {t(approveLabel)}\n"
  ),
  text(
    "approval-card.tsx",
    '{decided ? `${LABELS[current]}: ${title}` : ""}',
    '{decided ? `${t(LABELS[current])}: ${title}` : ""}'
  ),

  imports("clarifying-question.tsx"),
  hook("clarifying-question.tsx", "}: ClarifyingQuestionProps) {\n"),
  text(
    "clarifying-question.tsx",
    "{ id: OTHER, label: otherLabel }",
    "{ id: OTHER, label: t(otherLabel) }"
  ),
  text(
    "clarifying-question.tsx",
    "const receipt = isSkipped && !final ? `Skipped, ${skippedText}` : summary;",
    'const receipt = isSkipped && !final ? t("Skipped, {reason}", { reason: t(skippedText) }) : summary;'
  ),
  text(
    "clarifying-question.tsx",
    '<TextMorph>{done ? "" : "Needs your answer"}</TextMorph>',
    '<TextMorph>{done ? "" : t("Needs your answer")}</TextMorph>'
  ),
  text(
    "clarifying-question.tsx",
    'placeholder="Type your answer"\n                        aria-label={otherLabel}',
    'placeholder={t("Type your answer")}\n                        aria-label={t(otherLabel)}'
  ),
  text(
    "clarifying-question.tsx",
    'aria-label="Send answer"',
    'aria-label={t("Send answer")}'
  ),
  text(
    "clarifying-question.tsx",
    "                    Skip\n",
    '                    {t("Skip")}\n'
  ),
  text(
    "clarifying-question.tsx",
    "                    Continue\n",
    '                    {t("Continue")}\n'
  ),

  imports("prompt-composer.tsx"),
  hook("prompt-composer.tsx", "}: PromptComposerProps) {\n"),
  text(
    "prompt-composer.tsx",
    "placeholder={placeholder}\n          aria-label={placeholder}",
    "placeholder={t(placeholder)}\n          aria-label={t(placeholder)}"
  ),
  text(
    "prompt-composer.tsx",
    'aria-label="Attach files"',
    'aria-label={t("Attach files")}'
  ),
  text(
    "prompt-composer.tsx",
    'aria-label={action === "stop" ? "Stop" : action === "wait" ? "Sending" : "Send"}',
    'aria-label={action === "stop" ? t("Stop") : action === "wait" ? t("Sending") : t("Send")}'
  ),
  text(
    "prompt-composer.tsx",
    "        Drop files to attach\n",
    '        {t("Drop files to attach")}\n'
  ),

  imports("voice-input.tsx"),
  hook("voice-input.tsx", "}: VoiceInputProps) {\n"),
  text(
    "voice-input.tsx",
    'aria-label={status === "idle" ? "Dictate" : listening ? "Stop and transcribe" : transcribing ? "Transcribing" : blocked ? "Microphone blocked" : "Didn’t catch that"}',
    'aria-label={t(status === "idle" ? "Dictate" : listening ? "Stop and transcribe" : transcribing ? "Transcribing" : blocked ? "Microphone blocked" : "Didn’t catch that")}'
  ),
  text(
    "voice-input.tsx",
    '<TextMorph>{transcribing ? "Transcribing" : "Listening"}</TextMorph>',
    '<TextMorph>{transcribing ? t("Transcribing") : t("Listening")}</TextMorph>'
  ),
  text("voice-input.tsx", 'aria-label="Cancel"', 'aria-label={t("Cancel")}'),
  text(
    "voice-input.tsx",
    '<TextMorph animateWidth={false}>{blocked ? "Microphone blocked" : "Didn’t catch that"}</TextMorph>',
    '<TextMorph animateWidth={false}>{blocked ? t("Microphone blocked") : t("Didn’t catch that")}</TextMorph>'
  ),
  text(
    "voice-input.tsx",
    '{errorText ?? (blocked ? "Allow the microphone in your browser’s site settings, then try again." : "Speak a little closer to the microphone.")}',
    '{errorText ?? (blocked ? t("Allow the microphone in your browser’s site settings, then try again.") : t("Speak a little closer to the microphone."))}'
  ),
  text(
    "voice-input.tsx",
    "                Try again\n",
    '                {t("Try again")}\n'
  ),
  text(
    "voice-input.tsx",
    '{listening ? "Listening" : transcribing ? "Transcribing" : ""}',
    '{listening ? t("Listening") : transcribing ? t("Transcribing") : ""}'
  ),

  {
    file: "voice-input.tsx",
    why: 'While transcribing, the timer and Cancel are invisible but kept their width, so the label ("Đang chép lời") was cut off in the composer\'s toolbar. They leave the layout then.',
    from: "          {startedAt !== undefined && (",
    to: "          {startedAt !== undefined && !transcribing /* patched (hairline/patch.mjs): no hidden width */ && (",
  },
  {
    file: "voice-input.tsx",
    why: "Cancel, as the timer above.",
    from: "          {onCancel && (",
    to: "          {onCancel && !transcribing /* patched (hairline/patch.mjs): no hidden width */ && (",
  },

  // The error text comes from HELP here or from voice-session.ts's VoiceError messages; both are keys in the table.
  imports("voice-talk.tsx"),
  {
    file: "voice-talk.tsx",
    why: `${ORB} Takes \`visual\`; also declares \`t\` (see TEXT).`,
    from: 'export function VoiceTalk({ session: given, mode = "tap", size = 200, colors, tone, label = "Voice assistant", labels, className = "", ...options }: VoiceTalkProps) {\n',
    to: 'export function VoiceTalk({ session: given, mode = "tap", size = 200, colors, tone, label = "Voice assistant", labels, className = "", visual, /* patched (hairline/patch.mjs) */ ...options }: VoiceTalkProps) {\n  const t = useHairlineText(); // patched (hairline/patch.mjs)\n',
  },
  {
    file: "voice-talk.tsx",
    why: ORB,
    from: "  /** The orb's diameter in px. */\n  size?: number;",
    to: "  /** Drawn where the orb was (patched (hairline/patch.mjs)): the app's own character. */\n  visual?: React.ReactNode;\n  /** The orb's diameter in px. */\n  size?: number;",
  },
  {
    file: "voice-talk.tsx",
    why: ORB,
    from: 'import { VoiceOrb } from "./voice-orb";\n',
    to: "// patched (hairline/patch.mjs): no VoiceOrb, the caller draws `visual`.\n",
  },
  {
    file: "voice-talk.tsx",
    why: ORB,
    from: "        <VoiceOrb state={session.state} getLevel={session.getLevel} getSpectrum={session.getSpectrum} size={size} colors={colors} tone={tone} label={label} />",
    to: "        {visual /* patched (hairline/patch.mjs): in place of the orb */}",
  },
  text(
    "voice-talk.tsx",
    '(HELP[error.kind] ?? error.message) : "";',
    't(HELP[error.kind] ?? error.message) : "";'
  ),
  text(
    "voice-talk.tsx",
    'const say = phase === "error" ? (error?.message ?? "") :',
    'const say = phase === "error" ? t(error?.message ?? "") :'
  ),
  text(
    "voice-talk.tsx",
    'phase === "thinking" ? l.thinking : "Speaking";',
    'phase === "thinking" ? l.thinking : t("Speaking");'
  ),

  imports("code-block.tsx"),
  hook("code-block.tsx", "}: CodeBlockProps) {\n"),
  text(
    "code-block.tsx",
    '            language ?? "code"\n',
    '            language ?? t("code")\n'
  ),
  text(
    "code-block.tsx",
    'aria-label="Wrap lines"',
    'aria-label={t("Wrap lines")}'
  ),
  text(
    "code-block.tsx",
    'labels={COPY_LABELS}\n          aria-label="Copy code"',
    'labels={{ idle: t(COPY_LABELS.idle), success: t(COPY_LABELS.success), error: t(COPY_LABELS.error) }}\n          aria-label={t("Copy code")}'
  ),
  text(
    "code-block.tsx",
    'labels={{ idle: applyLabel, pending: "Applying", success: "Applied", error: "Try again" }}',
    'labels={{ idle: t(applyLabel), pending: t("Applying"), success: t("Applied"), error: t("Try again") }}'
  ),
  text(
    "code-block.tsx",
    'aria-label={`${language ?? "Code"}${filename ? `, ${filename}` : ""}`}',
    'aria-label={`${language ?? t("Code")}${filename ? `, ${filename}` : ""}`}'
  ),
  text(
    "code-block.tsx",
    '<TextMorph>{expanded ? "Show less" : `Show ${hidden} more line${hidden === 1 ? "" : "s"}`}</TextMorph>',
    '<TextMorph>{expanded ? t("Show less") : t(hidden === 1 ? "Show {n} more line" : "Show {n} more lines", { n: hidden })}</TextMorph>'
  ),
  imports("footer-parts.tsx"),
  hook(
    "footer-parts.tsx",
    "export function FooterNav({ columns, onAim }: { columns: FooterColumn[]; onAim?: (column: HTMLElement | null, index: number) => void }) {\n"
  ),
  text("footer-parts.tsx", 'aria-label="Footer"', 'aria-label={t("Footer")}'),
  imports("code-input.tsx"),
  hook("code-input.tsx", "}: CodeInputProps) {\n"),
  text(
    "code-input.tsx",
    'const labelText = right ? "Verified" : wrong ? "That code didn\'t work" : phase === "checking" ? "Checking the code" : label;',
    'const labelText = right ? t("Verified") : wrong ? t("That code didn\'t work") : phase === "checking" ? t("Checking the code") : label; // patched (hairline/patch.mjs)'
  ),
  text(
    "code-input.tsx",
    "<span>Didn’t get it?</span>",
    '<span>{t("Didn’t get it?")}</span>'
  ),
  text(
    "code-input.tsx",
    '{left && left > 0 ? "You can resend the code shortly." : ""}',
    '{left && left > 0 ? t("You can resend the code shortly.") : ""}'
  ),
  text(
    "code-input.tsx",
    "              Resend in 0:\n",
    '              {t("Resend in 0:")}\n'
  ),
  text(
    "code-input.tsx",
    'labels={{ idle: "Resend code", pending: "Sending", success: "Sent", error: "Try again" }}',
    'labels={{ idle: t("Resend code"), pending: t("Sending"), success: t("Sent"), error: t("Try again") }}'
  ),
  text(
    "code-input.tsx",
    '{right ? "Code verified" : wrong ? "That code didn\'t work. Enter it again." : phase === "checking" ? "Checking the code" : ""}',
    '{right ? t("Code verified") : wrong ? t("That code didn\'t work. Enter it again.") : phase === "checking" ? t("Checking the code") : ""}'
  ),
  imports("inline-edit.tsx"),
  hook("inline-edit.tsx", "}: InlineEditProps) {\n"),
  text(
    "inline-edit.tsx",
    'setAnnounce(result === sent ? "Saved" : `Saved as ${result}`);',
    'setAnnounce(result === sent ? t("Saved") : t("Saved as {value}", { value: result })); // patched (hairline/patch.mjs)'
  ),
  text(
    "inline-edit.tsx",
    "setAnnounce(`Not saved. ${message}`);",
    'setAnnounce(t("Not saved. {message}", { message }));'
  ),
  text(
    "inline-edit.tsx",
    '      refuse(err instanceof Error ? err.message : "Couldn\'t save that.", next, id);',
    '      refuse(err instanceof Error ? err.message : t("Couldn\'t save that."), next, id);'
  ),
  text(
    "inline-edit.tsx",
    '        (err) => refuse(err instanceof Error ? err.message : "Couldn\'t save that.", next, id),',
    '        (err) => refuse(err instanceof Error ? err.message : t("Couldn\'t save that."), next, id),'
  ),
  text(
    "inline-edit.tsx",
    '<TextMorph className="ml-1">{left === 1 ? "character left" : "characters left"}</TextMorph>',
    '<TextMorph className="ml-1">{t(left === 1 ? "character left" : "characters left")}</TextMorph>'
  ),
  text(
    "inline-edit.tsx",
    '<TextMorph>{status === "success" ? "Saved" : "Saving"}</TextMorph>',
    '<TextMorph>{t(status === "success" ? "Saved" : "Saving")}</TextMorph>'
  ),
  imports("relative-time.tsx"),
  hook(
    "relative-time.tsx",
    'export function RelativeTime({ date, prefix, justNow = "just now", locales, className = "", ...props }: RelativeTimeProps) {\n'
  ),
  text(
    "relative-time.tsx",
    '<Words key={mounted ? "client" : "server"} n={p.n} unit={p.unit} />',
    '{/* patched (hairline/patch.mjs) */}\n      <Words key={mounted ? "client" : "server"} n={p.n} unit={p.n !== null ? t(p.unit) : p.unit === "just now" ? t(p.unit) : p.unit} />'
  ),

  {
    file: "trend-chart.tsx",
    why: "Energy history charts shade away periods behind the line with a short semantic-token label.",
    from: "  /** For dates and numbers; the viewer's own by default. */\n  locale?: string;\n  className?: string;\n}",
    to: "  /** For dates and numbers; the viewer's own by default. */\n  locale?: string;\n  /** Shaded time bands behind the line (epoch ms), e.g. away periods (patched (hairline/patch.mjs)). */\n  bands?: { start: number; end: number; label?: string }[];\n  className?: string;\n}",
  },
  {
    file: "trend-chart.tsx",
    why: "Takes the `bands` prop of the patch above.",
    from: '  label,\n  locale,\n  className = "",\n}: TrendChartProps) {',
    to: '  label,\n  locale,\n  bands, // patched (hairline/patch.mjs)\n  className = "",\n}: TrendChartProps) {',
  },
  {
    file: "trend-chart.tsx",
    why: "Renders shaded time bands behind the line using semantic tokens, clamped to the plot edges.",
    from: '              className="absolute inset-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/40"\n            >\n              <div\n                className="absolute inset-0"',
    to: "              className=\"absolute inset-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/40\"\n            >\n              {/* patched (hairline/patch.mjs): shaded time bands; a label shows only where it fits */}\n              {width > 0 &&\n                (() => {\n                  let prevEnd = -Infinity; // patched (hairline/patch.mjs)\n                  return bands?.map((b, bi) => {\n                    const left = Math.max(0, Math.min(width, x(b.start)));\n                    const right = Math.max(0, Math.min(width, x(b.end)));\n                    const w = right - left;\n                    if (w < 1) return null;\n                    const mid = left + w / 2;\n                    const shift = mid < 36 ? \"0%\" : mid > width - 36 ? \"-100%\" : \"-50%\";\n                    const labelX = mid < 36 ? left : mid > width - 36 ? right : mid;\n                    const labelW = (b.label?.length ?? 0) * 6 + 12; // patched (hairline/patch.mjs)\n                    const labelLeft = labelX - (shift === \"0%\" ? 0 : shift === \"-100%\" ? labelW : labelW / 2); // patched (hairline/patch.mjs)\n                    const showLabel = !!b.label && w >= labelW && labelLeft >= prevEnd + 4; // patched (hairline/patch.mjs)\n                    if (showLabel) prevEnd = labelLeft + labelW; // patched (hairline/patch.mjs)\n                    return (\n                      <React.Fragment key={`${b.start}-${b.end}-${bi}`}>\n                        <div\n                          aria-hidden=\"true\"\n                          className=\"pointer-events-none absolute border-x border-dashed border-border bg-muted/80\"\n                          style={{ left, width: w, top: TOP, height: plotH - TOP }}\n                        />\n                        {showLabel ? (\n                          <span\n                            aria-hidden=\"true\"\n                            className=\"pointer-events-none absolute whitespace-nowrap rounded-sm bg-muted px-1.5 py-0.5 text-[10.5px] font-medium leading-none text-muted-foreground\"\n                            style={{ left: labelX, top: TOP + 4, transform: `translateX(${shift})` }}\n                          >\n                            {b.label}\n                          </span>\n                        ) : null}\n                      </React.Fragment>\n                    );\n                  });\n                })()}\n              <div\n                className=\"absolute inset-0\"",
  },
  {
    file: "combo-chart.tsx",
    why: "Daily energy history charts shade away periods behind the bars and show a one-line note below the chart.",
    from: "  format?: Intl.NumberFormatOptions;\n  locales?: string | string[];\n}",
    to: "  format?: Intl.NumberFormatOptions;\n  locales?: string | string[];\n  /** Shaded slot bands behind the bars (0..days.length), e.g. away periods (patched (hairline/patch.mjs)). */\n  bands?: { from: number; to: number; label?: string }[];\n  /** One-line note under the chart, e.g. explaining away bands (patched (hairline/patch.mjs)). */\n  note?: string;\n}",
  },
  {
    file: "combo-chart.tsx",
    why: "Takes the `bands` and `note` props of the patch above.",
    from: '  unit, // patched (hairline/patch.mjs)\n  format,\n  locales,\n  className = "",',
    to: '  unit, // patched (hairline/patch.mjs)\n  format,\n  locales,\n  bands, // patched (hairline/patch.mjs)\n  note, // patched (hairline/patch.mjs)\n  className = "",',
  },
  {
    file: "combo-chart.tsx",
    why: "Renders shaded slot bands behind the bars using semantic tokens, clamped to the plot edges.",
    from: '            style={{ left: "var(--gutter)" }}\n          >\n            {days.map((d, i) => {',
    to: "            style={{ left: \"var(--gutter)\" }}\n          >\n            {/* patched (hairline/patch.mjs): shaded slot bands; a label shows only where it fits */}\n            {width > 0 &&\n              (() => {\n                let prevEnd = -Infinity; // patched (hairline/patch.mjs)\n                return bands?.map((b, bi) => {\n                  const left = Math.max(0, Math.min(width, b.from * slot));\n                  const right = Math.max(0, Math.min(width, b.to * slot));\n                  const w = right - left;\n                  if (w < 1) return null;\n                  const mid = left + w / 2;\n                  const shift = mid < 36 ? \"0%\" : mid > width - 36 ? \"-100%\" : \"-50%\";\n                  const labelX = mid < 36 ? left : mid > width - 36 ? right : mid;\n                  const labelW = (b.label?.length ?? 0) * 6 + 12; // patched (hairline/patch.mjs)\n                  const labelLeft = labelX - (shift === \"0%\" ? 0 : shift === \"-100%\" ? labelW : labelW / 2); // patched (hairline/patch.mjs)\n                  const showLabel = !!b.label && w >= labelW && labelLeft >= prevEnd + 4; // patched (hairline/patch.mjs)\n                  if (showLabel) prevEnd = labelLeft + labelW; // patched (hairline/patch.mjs)\n                  return (\n                    <React.Fragment key={`${b.from}-${b.to}-${bi}`}>\n                      <div\n                        aria-hidden=\"true\"\n                        className=\"pointer-events-none absolute border-x border-dashed border-border bg-muted/80\"\n                        style={{ left, width: w, top: TOP, height: plotH - TOP }}\n                      />\n                      {showLabel ? (\n                        <span\n                          aria-hidden=\"true\"\n                          className=\"pointer-events-none absolute whitespace-nowrap rounded-sm bg-muted px-1.5 py-0.5 text-[10.5px] font-medium leading-none text-muted-foreground\"\n                          style={{ left: labelX, top: TOP + 4, transform: `translateX(${shift})` }}\n                        >\n                          {b.label}\n                        </span>\n                      ) : null}\n                    </React.Fragment>\n                  );\n                });\n              })()}\n            {days.map((d, i) => {",
  },
  {
    file: "combo-chart.tsx",
    why: "Renders the optional one-line note under the chart.",
    from: '          ))}\n        </dl>\n\n        <p aria-live="polite" className="sr-only">',
    to: '          ))}\n        </dl>\n        {/* patched (hairline/patch.mjs): one-line note under the chart */}\n        {note ? <p className="mt-3 text-xs text-muted-foreground">{note}</p> : null}\n\n        <p aria-live="polite" className="sr-only">',
  },
  {
    file: "combo-chart.tsx",
    why: "Plan away days render their bar greyed out and stay out of the chart's own sum.",
    from: '  /** In the readout, e.g. "Thursday 2 October". Defaults to label. */\n  title?: string;\n}',
    to: '  /** In the readout, e.g. "Thursday 2 October". Defaults to label. */\n  title?: string;\n  /** Greyed out (e.g. away day) and excluded from the header total/average (patched (hairline/patch.mjs)). */\n  muted?: boolean;\n}',
  },
  {
    file: "combo-chart.tsx",
    why: "Excludes muted (away) days from the ComboChart's own total and daily average.",
    from: "  const total = values.reduce((s, v) => s + v, 0);\n  const daily = n ? total / n : 0;",
    to: "  const counted = days.filter((d) => !d.muted); // patched (hairline/patch.mjs)\n  const total = counted.reduce((s, d) => s + d.value, 0); // patched (hairline/patch.mjs)\n  const daily = counted.length ? total / counted.length : 0; // patched (hairline/patch.mjs)",
  },
  {
    file: "combo-chart.tsx",
    why: "Best and quietest day come from the counted days only; an away day never wins.",
    from: "  const best = values.indexOf(Math.max(...values));\n  const quiet = values.indexOf(Math.min(...values));",
    to: "  const best = days.reduce((m, d, i) => (d.muted || (m >= 0 && d.value <= values[m]) ? m : i), -1); // patched (hairline/patch.mjs)\n  const quiet = days.reduce((m, d, i) => (d.muted || (m >= 0 && d.value >= values[m]) ? m : i), -1); // patched (hairline/patch.mjs)",
  },
  {
    file: "combo-chart.tsx",
    why: "Renders muted (away) bars using the semantic muted-foreground token instead of the primary bar colour.",
    from: "                      background: BAR,",
    to: '                      background: d.muted ? "var(--muted-foreground)" : BAR, // patched (hairline/patch.mjs)',
  },
]

export function apply(read, write, patches = PATCHES) {
  const failed = []
  for (const patch of patches) {
    // A Windows checkout or install has CRLF; patches are written with LF.
    const source = read(patch.file).replaceAll("\r\n", "\n")
    if (source.includes(patch.to)) continue
    if (!source.includes(patch.from)) {
      failed.push(`${patch.file}: ${patch.why}`)
      continue
    }
    write(patch.file, source.replace(patch.from, patch.to))
    console.log(`patched ${patch.file}`)
  }
  return failed
}

// pathToFileURL: a hand-built `file://${argv[1]}` never matches on Windows (backslashes, no third slash), so the script did nothing there.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const failed = apply(
    (file) => readFileSync(new URL(file, DIR), "utf8"),
    (file, text) => writeFileSync(new URL(file, DIR), text)
  )
  if (failed.length) {
    console.error(
      `Hairline patches no longer match upstream:\n- ${failed.join("\n- ")}`
    )
    process.exit(1)
  }
}
