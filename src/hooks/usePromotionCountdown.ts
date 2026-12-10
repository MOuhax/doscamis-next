"use client";

import { useEffect, useState } from "react";

// Last safe order times to arrive by Christmas
// (6-10 working days + 4-6 for printing, see docs/marketing-dec-2026.md)
const PERSONALISED_CHRISTMAS_CUTOFF = Date.parse("2026-12-04T23:59:59+01:00");
const PLAIN_CHRISTMAS_CUTOFF = Date.parse("2026-12-10T23:59:59+01:00");

export function useChristmasDeliveryNote() {
  // Null until mount so server and client render the same markup
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    const now = Date.now();
    // After the last cutoff nothing can be promised for Christmas, so say nothing
    setNote(
      now <= PERSONALISED_CHRISTMAS_CUTOFF
        ? "Con nome e numero: ordina entro venerdì 4 dicembre per averla a Natale"
        : now <= PLAIN_CHRISTMAS_CUTOFF
          ? "Per Natale ordina entro giovedì 10 dicembre, senza nome e numero"
          : null,
    );
  }, []);

  return note;
}
