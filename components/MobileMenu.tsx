"use client";

/** Native popover: Escape, focus return and top layer come from the browser. */
export function MobileMenu({ open, close, children }: { open: string; close: string; children: React.ReactNode }) {
  return (
    <div className="lg:hidden">
      <button type="button" popoverTarget="menu" className="min-h-11 px-1 font-display font-semibold text-ink">{open}</button>
      <div
        id="menu"
        popover="auto"
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-paper px-5 pb-10 pt-24"
        onClick={(e) => {
          if ((e.target as Element).closest("a")) e.currentTarget.hidePopover();
        }}
      >
        <button type="button" popoverTarget="menu" popoverTargetAction="hide" className="absolute right-5 top-3.5 min-h-11 px-1 font-display font-semibold text-ink">{close}</button>
        {children}
      </div>
    </div>
  );
}
