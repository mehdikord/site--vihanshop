"use client";

import { useEffect } from "react";
import { trackPostViewAction } from "@/app/(shop)/_actions/post-view";

/** Reports a post view once per browser session (the server throttles per IP as well). */
export function ViewTracker({ postId }: { postId: number }) {
  useEffect(() => {
    const key = `viewed:post:${postId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // storage unavailable (private mode): the server-side throttle still applies
    }
    void trackPostViewAction(postId).catch(() => {});
  }, [postId]);
  return null;
}
