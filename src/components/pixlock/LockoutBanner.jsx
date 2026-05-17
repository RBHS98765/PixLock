import { ShieldAlert, Clock } from 'lucide-react';

export default function LockoutBanner({ lockedUntil }) {
  const remaining = Math.max(0, Math.ceil((new Date(lockedUntil) - Date.now()) / 1000 / 60));
  return (
    <div className="flex items-start gap-3 bg-destructive/10 border border-destructive/20 rounded-2xl px-4 py-3">
      <ShieldAlert size={20} className="text-destructive shrink-0 mt-0.5" />
      <div>
        <p className="font-nunito font-700 text-destructive text-sm">Account temporarily locked</p>
        <p className="text-xs text-destructive/80 font-inter flex items-center gap-1 mt-0.5">
          <Clock size={11} /> Try again in ~{remaining} minute{remaining !== 1 ? 's' : ''}
        </p>
      </div>
    </div>
  );
}