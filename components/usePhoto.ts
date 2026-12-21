"use client";

import { useEffect, useState } from "react";

/** True when a photo exists at public/me.png. Until then the site shows initials. */
export function usePhoto(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const img = new Image();
    img.onload = () => setOk(true);
    img.src = "/me.png";
  }, []);
  return ok;
}
