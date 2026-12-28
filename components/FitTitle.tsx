import { nohemi } from "@/lib/nohemi";

const TRACKING = -50; // Thousandths of an em, as in tracking-tighter.

interface FitTitleProps {
  as?: "h1" | "h2";
  children: string;
}

/**
 * One-line title as wide as its container: the more text, the smaller the letters.
 * An SVG, not `cqi` units: Safari applies the page zoom twice to those and the title falls short.
 */
export default function FitTitle({ as: Tag = "h1", children }: FitTitleProps) {
  const glyphs = [...children].map((c) => nohemi[c] ?? nohemi.m);
  // Empty space around the first and last letters: left out, so the ink itself touches both margins.
  const left = glyphs[0]?.[1] ?? 0;
  const right = glyphs.at(-1)?.[2] ?? 0;
  const width = glyphs.reduce((sum, [advance]) => sum + advance + TRACKING, -TRACKING) - left - right;

  return (
    <Tag className="font-nohemi font-normal text-[#222222] dark:text-zinc-100">
      <svg viewBox={`${left} -677 ${width} 800`} className="block w-full overflow-visible select-none">
        <text fontSize={1000} letterSpacing={TRACKING} fill="currentColor" style={{ fontKerning: "none" }}>
          {children}
        </text>
      </svg>
    </Tag>
  );
}
