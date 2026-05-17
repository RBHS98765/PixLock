import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, Image, MapPin, Key, ChevronRight, Lock, Zap, Eye } from 'lucide-react';
import LogoBrand from '../components/pixlock/LogoBrand';

const features = [
  {
    icon: Image,
    color: 'bg-primary/10 text-primary',
    title: 'Choose Your Images',
    desc: 'Pick 3 familiar images that mean something to you — they become part of your password.'
  },
  {
    icon: MapPin,
    color: 'bg-accent/20 text-accent',
    title: 'Mark Secret Points',
    desc: 'Tap a specific spot on each image. Only you know where your secret points are.'
  },
  {
    icon: Key,
    color: 'bg-secondary text-secondary-foreground',
    title: 'Add Keywords',
    desc: 'Pair each point with a memorable word to add an extra layer of protection.'
  },
];

const stats = [
  { icon: Lock, label: 'Harder to crack', value: '10x' },
  { icon: Eye, label: 'Easier to remember', value: '95%' },
  { icon: Zap, label: 'Login in seconds', value: '<5s' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <LogoBrand size="sm" />
          <div className="flex items-center gap-3">
            <Link to="/sign-in" className="text-sm font-inter font-medium text-muted-foreground hover:text-foreground transition-colors">
              Sign in
            </Link>
            <Link to="/register" className="bg-primary text-primary-foreground px-5 py-2 rounded-xl text-sm font-inter font-semibold hover:bg-primary/90 transition-all shadow-md shadow-primary/20">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="inline-flex items-center gap-2 bg-secondary text-secondary-foreground rounded-full px-4 py-1.5 text-sm font-inter font-semibold mb-6">
            <ShieldCheck size={14} />
            Hybrid Visual Authentication
          </div>
          <h1 className="font-nunito font-900 text-5xl sm:text-6xl text-foreground leading-tight mb-4">
            Your password,<br />
            <span className="text-primary">made visual</span>
          </h1>
          <p className="text-lg text-muted-foreground font-inter max-w-xl mx-auto mb-10">
            PixLock replaces hard-to-remember passwords with images, secret points, and keywords — secure, personal, and surprisingly fun.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="flex items-center gap-2 bg-primary text-white px-8 py-3.5 rounded-2xl font-nunito font-700 text-lg hover:bg-primary/90 transition-all shadow-lg shadow-primary/25"
            >
              Create your visual password <ChevronRight size={20} />
            </Link>
            <Link
              to="/sign-in"
              className="flex items-center gap-2 border border-border text-foreground px-8 py-3.5 rounded-2xl font-inter font-medium hover:bg-muted transition-all"
            >
              Sign in
            </Link>
          </div>
        </motion.div>

        {/* Hero visual */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mt-16 grid grid-cols-3 gap-3 max-w-lg mx-auto"
        >
          {[
            'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400&q=80',
            'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80',
            'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&q=80',
          ].map((url, i) => (
            <div key={i} className="relative rounded-2xl overflow-hidden aspect-square shadow-lg">
              <img src={url} alt="" className="w-full h-full object-cover" />
              {i === 1 && (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                  <div className="bg-primary rounded-full p-2 shadow-lg shadow-primary/50 animate-pulse">
                    <MapPin size={18} className="text-white" fill="white" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </motion.div>
      </section>

      {/* Stats */}
      <section className="bg-card border-y border-border py-10">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-3 gap-6 text-center">
          {stats.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * i }}>
              <p className="font-nunito font-900 text-3xl text-primary mb-1">{s.value}</p>
              <p className="text-sm text-muted-foreground font-inter">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <h2 className="font-nunito font-800 text-3xl text-center text-foreground mb-12">How PixLock works</h2>
        <div className="grid sm:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 * i }}
              className="bg-card rounded-2xl p-6 border border-border shadow-sm"
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${f.color}`}>
                <f.icon size={22} />
              </div>
              <h3 className="font-nunito font-700 text-lg text-foreground mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground font-inter leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <div className="bg-primary rounded-3xl p-12 text-center text-white">
          <h2 className="font-nunito font-800 text-3xl mb-3">Ready to go passwordless?</h2>
          <p className="text-primary-foreground/80 font-inter mb-8">Create your free PixLock account in under a minute.</p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-white text-primary px-8 py-3.5 rounded-2xl font-nunito font-700 text-lg hover:bg-white/90 transition-all shadow-xl"
          >
            Get started free <ChevronRight size={20} />
          </Link>
        </div>
      </section>
    </div>
  );
}