import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, ShieldCheck, User, AlertCircle } from 'lucide-react';
import { client } from '@/api/client';
import { logSecurityEvent } from '../lib/logEvent';
import { withinTolerance } from '../lib/crypto';
import { getImageById, IMAGE_POOL } from '../lib/images';
import LogoBrand from '../components/pixlock/LogoBrand';
import StepIndicator from '../components/pixlock/StepIndicator';
import AuthCard from '../components/pixlock/AuthCard';
import ImageSelector from '../components/pixlock/ImageSelector';
import POIVerifyCanvas from '../components/pixlock/POIVerifyCanvas';
import LockoutBanner from '../components/pixlock/LockoutBanner';

const STEPS = ['Username', 'Images', 'Secret Points'];
const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

function buildLoginImagePool(correctIds) {
  const allImages = [...IMAGE_POOL].sort(() => Math.random() - 0.5);
  const pool = [...allImages];
  correctIds.forEach(id => {
    if (!pool.find(img => img.id === id)) {
      pool.splice(Math.floor(Math.random() * pool.length), 0, IMAGE_POOL.find(img => img.id === id));
    }
  });
  return pool.slice(0, 12);
}

export default function PixLogin() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [username, setUsername] = useState('');
  const [userRecord, setUserRecord] = useState(null);
  const [loginImagePool, setLoginImagePool] = useState([]);
  const [selectedImageIds, setSelectedImageIds] = useState([]);
  const [currentImageIdx, setCurrentImageIdx] = useState(0);
  const [clickedPois, setClickedPois] = useState({});

  const correctImageOrder = userRecord?.graphical_password?.map(g => g.image_id) || [];
  const selectedInOrder = correctImageOrder.filter(id => selectedImageIds.includes(id));

  // Resolve image — supports both pool images and custom uploaded images
  const resolveImage = (id) => {
    const fromPool = getImageById(id);
    if (fromPool) return fromPool;
    const gp = userRecord?.graphical_password?.find(g => g.image_id === id);
    if (gp?.image_url) return { id, url: gp.image_url, label: id };
    return null;
  };

  const currentVerifyImage = selectedInOrder[currentImageIdx] ? resolveImage(selectedInOrder[currentImageIdx]) : null;

  const handleUsernameSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const users = await client.entities.PixLockUser.filter({ username: username.trim() });
      if (users.length === 0) {
        setError('No account found with that username.');
        setLoading(false);
        return;
      }
      const user = users[0];
      if (user.locked_until && new Date(user.locked_until) > new Date()) {
        setUserRecord(user);
        setError('locked');
        setLoading(false);
        return;
      }
      const correctIds = user.graphical_password?.map(g => g.image_id) || [];
      // Build pool: for custom images, inject from graphical_password URLs; for pool images use buildLoginImagePool
      const poolIds = correctIds.filter(id => !id.startsWith('custom_'));
      const customEntries = user.graphical_password
        ?.filter(g => g.image_id.startsWith('custom_'))
        .map(g => ({ id: g.image_id, url: g.image_url, label: g.image_id })) || [];
      const pool = [...buildLoginImagePool(poolIds), ...customEntries];
      setUserRecord(user);
      setLoginImagePool(pool);
      setStep(1);
    } catch (e) {
      setError('Something went wrong. Please try again.');
    }
    setLoading(false);
  };

  const handleFinalVerify = async () => {
    setLoading(true);
    setError('');
    try {
      const correctIds = userRecord.graphical_password.map(g => g.image_id);
      const imageMatch = correctIds.every(id => selectedImageIds.includes(id)) && selectedImageIds.length === 3;
      if (!imageMatch) {
        await recordFailedAttempt();
        await logSecurityEvent(userRecord.username, 'login_failed', 'Wrong images selected');
        setError('Wrong images selected. Try again.');
        setLoading(false);
        return;
      }
      for (const gp of userRecord.graphical_password) {
        const clickedPoi = clickedPois[gp.image_id];
        if (!clickedPoi) {
          setError('Please click a point on all images.');
          setLoading(false);
          return;
        }
        const poiOk = withinTolerance({ x: gp.poi_x, y: gp.poi_y }, { x: clickedPoi.x, y: clickedPoi.y }, 8);
        if (!poiOk) {
          await recordFailedAttempt();
          await logSecurityEvent(userRecord.username, 'login_failed', 'Incorrect secret point');
          setError('Incorrect secret point. Try again.');
          setLoading(false);
          return;
        }
      }
      await client.entities.PixLockUser.update(userRecord.id, { login_attempts: 0, locked_until: null });
      await logSecurityEvent(userRecord.username, 'login_success');
      sessionStorage.setItem('pixlock_user', userRecord.username);
      navigate('/dashboard');
    } catch (e) {
      setError('Something went wrong. Please try again.');
    }
    setLoading(false);
  };

  const recordFailedAttempt = async () => {
    const attempts = (userRecord.login_attempts || 0) + 1;
    const updateData = { login_attempts: attempts };
    if (attempts >= MAX_ATTEMPTS) {
      updateData.locked_until = new Date(Date.now() + LOCK_MINUTES * 60 * 1000).toISOString();
      await logSecurityEvent(userRecord.username, 'account_locked', `Locked after ${MAX_ATTEMPTS} failed attempts`);
    }
    await client.entities.PixLockUser.update(userRecord.id, updateData);
    setUserRecord(prev => ({ ...prev, ...updateData }));
  };

  const toggleImage = (id) => {
    setSelectedImageIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const allVerifyComplete = selectedInOrder.every(id => clickedPois[id]) && selectedInOrder.length === 3;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="px-6 pt-6 pb-2 flex items-center justify-between">
        <LogoBrand size="sm" />
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground font-inter flex items-center gap-1 transition-colors">
          <ArrowLeft size={14} /> Home
        </Link>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-2xl">
          {step > 0 && (
            <div className="mb-8">
              <StepIndicator steps={STEPS} currentStep={step} />
            </div>
          )}

          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div key="s0" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <AuthCard className="max-w-md mx-auto">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <ShieldCheck size={32} className="text-primary" />
                    </div>
                    <h2 className="font-nunito font-800 text-2xl text-foreground mb-1">Welcome back</h2>
                    <p className="text-muted-foreground font-inter text-sm">Enter your username to begin</p>
                  </div>

                  {error === 'locked' && userRecord?.locked_until && (
                    <div className="mb-4"><LockoutBanner lockedUntil={userRecord.locked_until} /></div>
                  )}
                  {error && error !== 'locked' && (
                    <div className="flex items-center gap-2 text-destructive text-sm mb-4 bg-destructive/10 rounded-xl px-3 py-2 font-inter">
                      <AlertCircle size={14} /> {error}
                    </div>
                  )}

                  <div className="space-y-4">
                    <div className="relative">
                      <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && username.trim() && handleUsernameSubmit()}
                        placeholder="Your username"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring font-inter text-sm"
                      />
                    </div>
                    <button
                      onClick={handleUsernameSubmit}
                      disabled={!username.trim() || loading}
                      className="w-full flex items-center justify-center gap-2 bg-primary text-white py-3 rounded-xl font-nunito font-700 text-base disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
                    >
                      {loading ? 'Looking up…' : <>Continue <ArrowRight size={16} /></>}
                    </button>
                  </div>

                  <p className="mt-4 text-center text-sm text-muted-foreground font-inter">
                    <Link to="/forgot-password" className="text-primary font-semibold hover:underline">Forgot visual password?</Link>
                    <span className="mx-2 text-border">·</span>
                    <Link to="/account-recovery" className="text-primary font-semibold hover:underline">Account recovery</Link>
                  </p>
                  <p className="mt-3 text-center text-sm text-muted-foreground font-inter">
                    New here?{' '}
                    <Link to="/register" className="text-primary font-semibold hover:underline">Create account</Link>
                  </p>
                </AuthCard>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="s1" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <AuthCard>
                  <h2 className="font-nunito font-800 text-2xl text-foreground mb-1">Select your 3 images</h2>
                  <p className="text-muted-foreground font-inter text-sm mb-5">
                    Pick the same images you chose when registering.
                    <span className="ml-2 bg-secondary text-secondary-foreground text-xs px-2 py-0.5 rounded-full font-semibold">
                      {selectedImageIds.length}/3
                    </span>
                  </p>

                  {error && (
                    <div className="flex items-center gap-2 text-destructive text-sm mb-4 bg-destructive/10 rounded-xl px-3 py-2 font-inter">
                      <AlertCircle size={14} /> {error}
                    </div>
                  )}

                  <ImageSelector images={loginImagePool} selectedIds={selectedImageIds} onToggle={toggleImage} maxSelect={3} />

                  <div className="flex gap-3 mt-6">
                    <button onClick={() => { setStep(0); setError(''); }} className="flex items-center gap-2 border border-border text-foreground px-5 py-2.5 rounded-xl font-inter font-medium hover:bg-muted transition-all text-sm">
                      <ArrowLeft size={14} /> Back
                    </button>
                    <button
                      onClick={() => { setCurrentImageIdx(0); setStep(2); }}
                      disabled={selectedImageIds.length !== 3}
                      className="flex-1 flex items-center justify-center gap-2 bg-primary text-white py-2.5 rounded-xl font-nunito font-700 text-base disabled:opacity-40 hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
                    >
                      Next: Secret Points <ArrowRight size={16} />
                    </button>
                  </div>
                </AuthCard>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="s2" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <AuthCard>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-nunito font-800 text-2xl text-foreground">Tap your secret points</h2>
                    <span className="text-sm text-muted-foreground font-inter">Image {currentImageIdx + 1} of {selectedInOrder.length}</span>
                  </div>

                  {error && (
                    <div className="flex items-center gap-2 text-destructive text-sm mb-4 bg-destructive/10 rounded-xl px-3 py-2 font-inter">
                      <AlertCircle size={14} /> {error}
                    </div>
                  )}

                  <div className="flex gap-2 mb-5">
                    {selectedInOrder.map((imgId, i) => {
                      const img = resolveImage(imgId);
                      if (!img) return null;
                      return (
                        <button key={imgId} onClick={() => setCurrentImageIdx(i)}
                          className={`relative flex-1 rounded-xl overflow-hidden border-2 transition-all ${i === currentImageIdx ? 'border-primary' : 'border-border'}`}
                          style={{ aspectRatio: '4/3' }}>
                          <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
                          {clickedPois[imgId] && (
                            <div className="absolute inset-0 bg-accent/25 flex items-center justify-center">
                              <ShieldCheck size={18} className="text-accent" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {currentVerifyImage && (
                    <POIVerifyCanvas
                      imageUrl={currentVerifyImage.url}
                      imageLabel={currentVerifyImage.label}
                      clickedPoi={clickedPois[currentVerifyImage.id]}
                      onPoiClick={(poi) => setClickedPois(prev => ({ ...prev, [currentVerifyImage.id]: poi }))}

                    />
                  )}

                  <div className="flex gap-3 mt-6">
                    <button onClick={() => currentImageIdx > 0 ? setCurrentImageIdx(i => i - 1) : setStep(1)} className="flex items-center gap-2 border border-border text-foreground px-5 py-2.5 rounded-xl font-inter font-medium hover:bg-muted transition-all text-sm">
                      <ArrowLeft size={14} /> Back
                    </button>
                    {currentImageIdx < selectedInOrder.length - 1 ? (
                      <button
                        onClick={() => setCurrentImageIdx(i => i + 1)}
                        disabled={!clickedPois[currentVerifyImage?.id]}
                        className="flex-1 flex items-center justify-center gap-2 bg-primary text-white py-2.5 rounded-xl font-nunito font-700 disabled:opacity-40 hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
                      >
                        Next Image <ArrowRight size={16} />
                      </button>
                    ) : (
                      <button
                        onClick={handleFinalVerify}
                        disabled={!allVerifyComplete || loading}
                        className="flex-1 flex items-center justify-center gap-2 bg-primary text-white py-2.5 rounded-xl font-nunito font-700 disabled:opacity-40 hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
                      >
                        {loading ? 'Verifying…' : <><ShieldCheck size={16} /> Verify & Sign In</>}
                      </button>
                    )}
                  </div>
                </AuthCard>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}