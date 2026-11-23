"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { playChime, showSystemNotification, vibrateDevice } from "@/lib/alerts";

import type { QueueSnapshot, QueueStage } from "../queueRules";

type AlertStage = Extract<QueueStage, "next" | "your_turn">;
export type NotificationPermissionState = NotificationPermission | "unsupported";

export const ALERT_COPY: Record<AlertStage, { title: string; body: string }> = {
  next: {
    title: "You're next!",
    body: "Please head to the shop now.",
  },
  your_turn: {
    title: "It's your turn",
    body: "Please come to the counter.",
  },
};

const ALERT_STORAGE_PREFIX = "barber-queue-alert";

function isAlertStage(stage: QueueStage): stage is AlertStage {
  return stage === "next" || stage === "your_turn";
}

/** Stops the same alert from firing again when the page reloads in the same tab. */
function hasAnnounced(bookingId: string, stage: AlertStage): boolean {
  try {
    return sessionStorage.getItem(`${ALERT_STORAGE_PREFIX}:${bookingId}:${stage}`) === "1";
  } catch {
    return false;
  }
}

function markAnnounced(bookingId: string, stage: AlertStage): void {
  try {
    sessionStorage.setItem(`${ALERT_STORAGE_PREFIX}:${bookingId}:${stage}`, "1");
  } catch {
    // Storage can be disabled. The alert may then repeat after a reload, which is acceptable.
  }
}

function getNotificationPermission(): NotificationPermissionState {
  return "Notification" in window ? Notification.permission : "unsupported";
}

function subscribeToNothing(): () => void {
  return () => {};
}

/**
 * Fires an alert once when the customer becomes "next" or "your turn". Sound,
 * vibration and a system notification are best effort, and the on-screen
 * toast always shows.
 */
export function useQueueAlerts(snapshot: QueueSnapshot) {
  const [activeAlert, setActiveAlert] = useState<AlertStage | null>(null);
  const storedPermission = useSyncExternalStore<NotificationPermissionState>(
    subscribeToNothing,
    getNotificationPermission,
    () => "default",
  );
  const [requestedPermission, setRequestedPermission] = useState<NotificationPermissionState | null>(null);
  const previousStageRef = useRef<QueueStage | null>(null);

  const { bookingId, stage } = snapshot;

  useEffect(() => {
    const previousStage = previousStageRef.current;
    previousStageRef.current = stage;

    if (!isAlertStage(stage) || stage === previousStage || hasAnnounced(bookingId, stage)) {
      return;
    }

    markAnnounced(bookingId, stage);
    const copy = ALERT_COPY[stage];
    playChime();
    vibrateDevice([200, 100, 200, 100, 200]);
    showSystemNotification(copy.title, copy.body, bookingId);
    setActiveAlert(stage);
  }, [bookingId, stage]);

  const dismissAlert = useCallback(() => setActiveAlert(null), []);

  const requestPermission = useCallback(async (): Promise<void> => {
    if (!("Notification" in window)) {
      return;
    }
    setRequestedPermission(await Notification.requestPermission());
  }, []);

  return {
    activeAlert,
    dismissAlert,
    permission: requestedPermission ?? storedPermission,
    requestPermission,
  };
}
