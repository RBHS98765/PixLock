import { useEffect, useState } from 'react';
import { client } from '@/api/client';
import { motion } from 'framer-motion';
import { ShieldCheck, ShieldAlert, ShieldX, RotateCcw, Monitor, Clock } from 'lucide-react';

const EVENT_CONFIG = {
  login_success: {
    icon: ShieldCheck,
    color: 'text-accent',
    bg: 'bg-accent/10',
    label: 'Successful Sign-In',
  },
  login_failed: {
    icon: ShieldAlert,
    color: 'text-amber-500',
    bg: 'bg-amber-50',
    label: 'Failed Login Attempt',
  },
  password_reset: {
    icon: RotateCcw,
    color: 'text-primary',
    bg: 'bg-primary/10',
    label: 'Visual Password Reset',
  },
  account_locked: {
    icon: ShieldX,
    color: 'text-destructive',
    bg: 'bg-destructive/10',
    label: 'Account Locked',
  },
};

function parseDevice(ua) {
  if (!ua) return 'Unknown device';
  if (/iPhone|iPad|iPod/.test(ua)) return 'iOS Device';
  if (/Android/.test(ua)) return 'Android Device';
  if (/Windows/.test(ua)) return 'Windows';
  if (/Mac OS X/.test(ua)) return 'macOS';
  if (/Linux/.test(ua)) return 'Linux';
  return 'Unknown device';
}

function formatTime(iso) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function ActivityLog({ username }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!username) return;
    client.entities.SecurityEvent.filter({ username }, '-created_date', 30)
      .then(data => { setEvents(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [username]);

  return (
    <div className="bg-card rounded-3xl border border-border shadow-sm p-6">
      <h3 className="font-nunito font-700 text-lg text-foreground mb-5">Activity Log</h3>

      {loading && (
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-muted border-t-primary rounded-full animate-spin" />
        </div>
      )}

      {!loading && events.length === 0 && (
        <p className="text-sm text-muted-foreground font-inter text-center py-6">No activity recorded yet.</p>
      )}

      {!loading && events.length > 0 && (
        <div className="space-y-3">
          {events.map((ev, i) => {
            const cfg = EVENT_CONFIG[ev.event_type] || EVENT_CONFIG.login_failed;
            const Icon = cfg.icon;
            return (
              <motion.div
                key={ev.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-start gap-3 p-3 rounded-2xl bg-muted/40"
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${cfg.bg}`}>
                  <Icon size={16} className={cfg.color} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-inter font-semibold text-foreground">{cfg.label}</p>
                  {ev.details && (
                    <p className="text-xs text-muted-foreground font-inter mt-0.5">{ev.details}</p>
                  )}
                  <div className="flex flex-wrap gap-x-3 mt-1">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground font-inter">
                      <Clock size={10} /> {formatTime(ev.created_date)}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground font-inter">
                      <Monitor size={10} /> {parseDevice(ev.user_agent)}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}