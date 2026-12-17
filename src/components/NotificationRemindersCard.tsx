import React, { useEffect, useRef, useState } from 'react';
import { Bell, BellRing, CheckCircle2, Send } from 'lucide-react';
import { NotificationPillarSchedule } from '../types';

interface NotificationRemindersCardProps {
  schedules: {
    move: NotificationPillarSchedule;
    rest: NotificationPillarSchedule;
    hydrate: NotificationPillarSchedule;
  };
  onUpdateSchedule: (
    pillar: 'move' | 'rest' | 'hydrate',
    patch: Partial<NotificationPillarSchedule>
  ) => void;
}

const PILLAR_TITLES: Record<'move' | 'rest' | 'hydrate', string> = {
  move: 'Move Reminder',
  rest: 'Rest Wind-Down Reminder',
  hydrate: 'Hydrate Gentle Reminder',
};

export const NotificationRemindersCard: React.FC<NotificationRemindersCardProps> = ({
  schedules,
  onUpdateSchedule,
}) => {
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const lastFiredRef = useRef<Record<string, string>>({});

  const dispatchBrowserNotification = async (title: string, body: string) => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setStatusNotice(`In-app reminder preview: "${title} — ${body}" (Browser Notification API unsupported here).`);
      return;
    }
    if (Notification.permission !== 'granted') {
      setStatusNotice(`Reminder queued locally: "${title} — ${body}" (Enable browser notifications above for system push).`);
      return;
    }
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && reg.showNotification) {
          await reg.showNotification(title, {
            body,
            icon: '/pwa-192x192.png',
            tag: `tgpu-${title.toLowerCase()}`,
          });
          setStatusNotice(`Sent browser notification: ${title}`);
          return;
        }
      }
      new Notification(title, { body, icon: '/pwa-192x192.png' });
      setStatusNotice(`Sent browser notification: ${title}`);
    } catch {
      setStatusNotice(`Reminder note: "${title} — ${body}".`);
    }
  };

  // Client-side scheduler checking enabled HH:mm targets once per 30 seconds
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const todayKey = `${now.toISOString().slice(0, 10)}-${hhmm}`;

      (['move', 'rest', 'hydrate'] as const).forEach((pillar) => {
        const cfg = schedules[pillar];
        if (!cfg.enabled) return;
        if (cfg.timeOfDay === hhmm && lastFiredRef.current[pillar] !== todayKey) {
          lastFiredRef.current[pillar] = todayKey;
          void dispatchBrowserNotification(`TGPU Wellness · ${PILLAR_TITLES[pillar]}`, cfg.label);
        }
      });
    }, 30000);
    return () => window.clearInterval(id);
  }, [schedules]);

  const requestPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return;
    }
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === 'granted') {
      setStatusNotice('Browser notifications enabled for Move, Rest, and Hydrate reminders.');
    } else {
      setStatusNotice('Notifications declined in browser settings; gentle reminders remain visible in-app.');
    }
  };

  return (
    <div className="rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14]">
      <div className="flex flex-col justify-between gap-4 border-b border-black/8 pb-4 dark:border-white/10 sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#101410] dark:text-[#F2F6F3]">
            <Bell className="h-4.5 w-4.5 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
            <span>Custom Browser Notification Reminders</span>
          </h2>
          <p className="mt-1 text-xs text-[#65736A] dark:text-[#A9B8AF]">
            Schedule gentle Move, Rest, and Hydrate reminders with custom times, repeat cadences, and messages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#65736A] dark:text-[#A9B8AF]">
            Status:{' '}
            <strong className="text-[#103B2C] dark:text-[#D9F56C]">
              {permission === 'granted'
                ? 'Granted'
                : permission === 'denied'
                ? 'Blocked'
                : permission === 'unsupported'
                ? 'In-App Only'
                : 'Not enabled'}
            </strong>
          </span>

          {permission !== 'granted' && permission !== 'unsupported' && (
            <button
              type="button"
              onClick={requestPermission}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#103B2C] px-3.5 text-xs font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
            >
              <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Enable Browser Push</span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {(['move', 'rest', 'hydrate'] as const).map((pillar) => {
          const item = schedules[pillar];
          return (
            <div
              key={pillar}
              className="flex flex-col justify-between rounded-2xl border border-black/8 bg-[#FAFAF6] p-4 dark:border-white/10 dark:bg-[#15241C]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#101410] dark:text-[#F2F6F3]">
                    {PILLAR_TITLES[pillar]}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.enabled}
                    onClick={() => onUpdateSchedule(pillar, { enabled: !item.enabled })}
                    className={`inline-flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
                      item.enabled ? 'bg-[#059669]' : 'bg-black/20 dark:bg-white/20'
                    }`}
                  >
                    <span
                      className={`h-5 w-5 rounded-full bg-white transition-transform ${
                        item.enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <label className="space-y-1">
                    <span className="block text-[11px] font-medium text-[#65736A] dark:text-[#9FB0A6]">
                      Target Time
                    </span>
                    <input
                      type="time"
                      value={item.timeOfDay}
                      onChange={(e) => onUpdateSchedule(pillar, { timeOfDay: e.target.value })}
                      className="min-h-[38px] w-full rounded-lg border border-black/12 bg-white px-2 text-xs dark:border-white/15 dark:bg-[#101B14]"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="block text-[11px] font-medium text-[#65736A] dark:text-[#9FB0A6]">
                      Repeat Cadence
                    </span>
                    <select
                      value={item.intervalMinutes}
                      onChange={(e) =>
                        onUpdateSchedule(pillar, { intervalMinutes: Number(e.target.value) })
                      }
                      className="min-h-[38px] w-full rounded-lg border border-black/12 bg-white px-2 text-xs dark:border-white/15 dark:bg-[#101B14]"
                    >
                      <option value={60}>Every 60m</option>
                      <option value={90}>Every 90m</option>
                      <option value={120}>Every 2h</option>
                      <option value={1440}>Daily</option>
                    </select>
                  </label>
                </div>

                <label className="block space-y-1 text-xs">
                  <span className="block text-[11px] font-medium text-[#65736A] dark:text-[#9FB0A6]">
                    Custom Message
                  </span>
                  <input
                    type="text"
                    maxLength={120}
                    value={item.label}
                    onChange={(e) => onUpdateSchedule(pillar, { label: e.target.value })}
                    className="min-h-[38px] w-full rounded-lg border border-black/12 bg-white px-2.5 text-xs dark:border-white/15 dark:bg-[#101B14]"
                  />
                </label>
              </div>

              <button
                type="button"
                onClick={() =>
                  dispatchBrowserNotification(`TGPU Wellness · ${PILLAR_TITLES[pillar]}`, item.label)
                }
                className="mt-4 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-black/12 bg-white px-3 text-xs font-semibold text-[#103B2C] hover:bg-black/5 dark:border-white/15 dark:bg-[#101B14] dark:text-[#D9F56C]"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Send Test Reminder</span>
              </button>
            </div>
          );
        })}
      </div>

      {statusNotice && (
        <p className="mt-3 flex items-center gap-2 text-xs font-medium text-[#059669] dark:text-[#D9F56C]">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{statusNotice}</span>
        </p>
      )}
    </div>
  );
};
