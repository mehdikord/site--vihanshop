"use client";

import type { Alignment, Driver, Side } from "driver.js";
import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

// Expand collapsed form sections without clicking anything or losing their prior state.
let guiding = false;
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
function setGuiding(value: boolean) {
  guiding = value;
  listeners.forEach((notify) => notify());
}
export function useTourActive() {
  return useSyncExternalStore(subscribe, () => guiding, () => false);
}

export interface TourStep {
  target?: string;
  title: string;
  body: string;
  side?: Side;
  align?: Alignment;
  /** Only a create-form opener or a tab, never a submit or data action. */
  reveal?: string;
}

const faDigits = (s: string) => s.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
const MODAL = "[data-admin-modal]";

function findTarget(id: string) {
  for (const el of document.querySelectorAll<HTMLElement>(`[data-tour="${CSS.escape(id)}"]`)) {
    if (!el.getClientRects().length) continue;
    const style = getComputedStyle(el);
    if (style.visibility !== "hidden" && style.opacity !== "0") return el;
  }
  return null;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
async function waitFor<T>(fn: () => T | null, timeout = 4000) {
  const end = performance.now() + timeout;
  for (;;) {
    const value = fn();
    if (value || performance.now() > end) return value;
    await sleep(50);
  }
}

let active: Driver | null = null;
let closing = Promise.resolve();

export async function runTour(steps: TourStep[]) {
  if (active || !steps.length) return;
  const { driver } = await import("driver.js");
  // Esc can unmount the dialog just before its close promise settles.
  await closing;
  if (active || guiding || document.querySelector(MODAL)) return;
  flushSync(() => setGuiding(true));
  const plan = steps.filter((s) => !s.target || findTarget(s.target) || (s.reveal && findTarget(s.reveal)));
  if (!plan.length) return setGuiding(false);

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const opened: Element[] = [];
  const closeModal = async (modal: Element) => {
    if (!modal.isConnected) return;
    modal.querySelector<HTMLButtonElement>('[data-admin-modal-close]')?.click();
    await waitFor(() => (modal.isConnected ? null : true), 1200);
  };

  const prepare = async (index: number) => {
    const { target, reveal } = plan[index];
    while (opened.length) {
      const top = opened[opened.length - 1];
      const el = target && findTarget(target);
      if (top.isConnected && el && top.contains(el)) break;
      opened.pop();
      await closeModal(top);
    }
    if (!target || findTarget(target) || !reveal || active !== tour) return;
    const trigger = findTarget(reveal);
    if (!(trigger instanceof HTMLButtonElement) || trigger.type !== "button" || trigger.disabled) return;
    const before = new Set(document.querySelectorAll(MODAL));
    trigger.click();
    const el = await waitFor(() => findTarget(target));
    const modal = [...document.querySelectorAll(MODAL)].find((m) => !before.has(m));
    if (modal) {
      if (active !== tour) return closeModal(modal);
      opened.push(modal);
    }
    if (el) await sleep(reduce ? 80 : 320);
  };

  let busy = false;
  const go = async (delta: number) => {
    if (active !== tour || busy) return;
    let next = (tour.getActiveIndex() ?? 0) + delta;
    busy = true;
    try {
      // A filter refresh or a breakpoint change can hide an anchor mid-tour.
      while (next >= 0 && next < plan.length) {
        await prepare(next);
        if (active !== tour) return;
        const { target } = plan[next];
        if (!target || findTarget(target)) return tour.moveTo(next);
        next += delta;
      }
      if (next >= plan.length) tour.destroy();
    } finally {
      busy = false;
    }
  };

  const onKey = (event: KeyboardEvent) => {
    if (!tour.isActive()) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      if ((event.target as HTMLElement | null)?.closest('input,textarea,select,[contenteditable="true"]')) return;
      event.preventDefault();
      void go(event.key === "ArrowLeft" ? 1 : -1);
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      tour.destroy();
    }
  };

  const tour: Driver = driver({
    steps: plan.map(({ target, title, body, side, align, reveal }) => ({
      element: target ? () => findTarget(target)! : undefined,
      popover: { title, description: body, side, align: align ?? "start" },
      // Radix removes the previous target while the next form is being prepared.
      waitForRemovedElement: reveal ? 1200 : undefined,
    })),
    animate: !reduce, smoothScroll: !reduce, scrollIntoView: { block: "center" },
    overlayColor: "#1f1c1a", overlayOpacity: 0.62, stagePadding: 6, stageRadius: 14, popoverOffset: 14,
    popoverClass: "admin-tour", allowClose: true, overlayClickBehavior: "none",
    disableActiveInteraction: true, allowKeyboardControl: false, focus: "popover",
    showProgress: true, showButtons: ["next", "previous", "close"],
    progressText: "{{current}} از {{total}}", nextBtnText: "بعدی", prevBtnText: "قبلی",
    doneBtnText: "پایان راهنما", closeBtnLabel: "بستن راهنما",
    onNextClick: () => void go(1), onPrevClick: () => void go(-1), onDoneClick: () => tour.destroy(),
    onPopoverRender: (p) => {
      p.wrapper.dir = "rtl";
      p.progress.textContent = faDigits(p.progress.textContent ?? "");
      p.closeButton.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
    },
    onDestroyed: () => {
      removeEventListener("keydown", onKey, true);
      active = null;
      closing = (async () => {
        while (opened.length) await closeModal(opened.pop()!);
        setGuiding(false);
      })();
    },
  });
  active = tour;
  addEventListener("keydown", onKey, true);
  await prepare(0);
  tour.drive(0);
}
