import { ShieldCheck } from 'lucide-react';

export default function LogoBrand({ size = 'md' }) {
  const sizes = {
    sm: { icon: 20, title: 'text-xl', subtitle: 'text-xs' },
    md: { icon: 28, title: 'text-2xl', subtitle: 'text-sm' },
    lg: { icon: 40, title: 'text-4xl', subtitle: 'text-base' },
  };
  const s = sizes[size];

  return (
    <div className="flex items-center gap-2.5">
      <div className="bg-primary rounded-2xl p-2 shadow-lg shadow-primary/30">
        <ShieldCheck size={s.icon} className="text-white" />
      </div>
      <div>
        <h1 className={`font-nunito font-900 ${s.title} text-foreground leading-none`}>
          Pix<span className="text-primary">Lock</span>
        </h1>
        <p className={`${s.subtitle} text-muted-foreground font-inter`}>Visual Password System</p>
      </div>
    </div>
  );
}