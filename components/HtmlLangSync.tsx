"use client";

import { useEffect } from "react";
import { useProfile } from "@/lib/store";

export function HtmlLangSync() {
  const { profile } = useProfile();

  useEffect(() => {
    document.documentElement.lang = profile.language;
  }, [profile.language]);

  return null;
}
