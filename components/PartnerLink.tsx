"use client";

/** Goes to the contact form and fills in the partner type. */
export function PartnerLink({ type, children }: { type: string; children: React.ReactNode }) {
  return (
    <a
      href="#contatti"
      className="tile-button mt-9"
      onClick={() => {
        const select = document.querySelector<HTMLSelectElement>("#partner");
        if (select) select.value = type;
      }}
    >
      {children}
    </a>
  );
}
