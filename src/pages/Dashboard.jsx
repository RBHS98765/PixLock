import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, LogOut, User, Calendar, Lock, CheckCircle, Image, MapPin, Key } from 'lucide-react';
import LogoBrand from '../components/pixlock/LogoBrand';
import ActivityLog from '../components/pixlock/ActivityLog';

export default function Dashboard() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');

  useEffect(() => {
    // Get username from sessionStorage if set during login, otherwise just show generic message
    const stored = sessionStorage.getItem('pixlock_user');
    if (stored) setUsername(stored);
  }, []);

  const securityFeatures = [
    { icon: Image, label: 'Visual images', color: 'bg-primary/10 text-primary' },
    { icon: MapPin, label: 'Secret points', color: 'bg-accent/20 text-accent' },
    { icon: Key, label: 'Keywords', color: 'bg-secondary text-secondary-foreground' },
    { icon: Lock, label: 'SHA-256 hashed', color: 'bg-destructive/10 text-destructive' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-card/80 backdrop-blur-lg border-b border-border px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <LogoBrand size="sm" />
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground font-inter">
              <User size={14} />
              {username || 'Authenticated'}
            </div>
            <button
              onClick={() => { sessionStorage.removeItem('pixlock_user'); navigate('/sign-in'); }}
              className="flex items-center gap-2 text-sm border border-border text-foreground px-4 py-2 rounded-xl hover:bg-muted transition-all font-inter"
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Welcome hero */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className="w-20 h-20 bg-accent/15 rounded-full flex items-center justify-center mx-auto mb-4"
          >
            <CheckCircle size={40} className="text-accent" />
          </motion.div>
          <h1 className="font-nunito font-900 text-4xl text-foreground mb-2">
            You're in! 🎉
          </h1>
          <p className="text-muted-foreground font-inter text-lg">
            Your visual password was verified successfully.
          </p>
        </motion.div>

        {/* Security summary card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-card rounded-3xl border border-border shadow-xl p-8 mb-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-primary/10 rounded-2xl p-3">
              <ShieldCheck size={24} className="text-primary" />
            </div>
            <div>
              <h2 className="font-nunito font-700 text-xl text-foreground">Your security layers</h2>
              <p className="text-sm text-muted-foreground font-inter">PixLock verified all 3 layers to grant you access.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {securityFeatures.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i + 0.3 }}
                className="flex flex-col items-center text-center p-4 bg-muted/50 rounded-2xl"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2 ${f.color}`}>
                  <f.icon size={18} />
                </div>
                <p className="text-xs font-inter font-semibold text-foreground">{f.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Session info */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card rounded-3xl border border-border shadow-sm p-6 mb-6"
        >
          <h3 className="font-nunito font-700 text-lg text-foreground mb-4">Session info</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-border">
              <div className="flex items-center gap-2 text-sm text-muted-foreground font-inter">
                <Calendar size={14} /> Login time
              </div>
              <span className="text-sm font-inter font-medium text-foreground">
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-border">
              <div className="flex items-center gap-2 text-sm text-muted-foreground font-inter">
                <Lock size={14} /> Auth method
              </div>
              <span className="text-sm font-inter font-medium text-foreground">Graphical Password</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground font-inter">
                <ShieldCheck size={14} /> Status
              </div>
              <span className="text-xs bg-accent/15 text-accent font-semibold px-3 py-1 rounded-full font-inter">
                ✓ Authenticated
              </span>
            </div>
          </div>
        </motion.div>

        {/* Activity Log */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mb-6"
        >
          <ActivityLog username={username} />
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <Link
            to="/sign-in"
            className="flex-1 flex items-center justify-center gap-2 border border-border text-foreground px-6 py-3 rounded-xl font-inter font-medium hover:bg-muted transition-all text-sm"
          >
            <LogOut size={14} /> Sign out
          </Link>
          <Link
            to="/register"
            className="flex-1 flex items-center justify-center gap-2 bg-primary text-white px-6 py-3 rounded-xl font-nunito font-700 hover:bg-primary/90 transition-all shadow-md shadow-primary/20 text-sm"
          >
            Register another account
          </Link>
        </motion.div>
      </div>
    </div>
  );
}