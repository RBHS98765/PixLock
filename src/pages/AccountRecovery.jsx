import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle, ShieldCheck, User, HelpCircle, AlertCircle } from 'lucide-react';
import { client } from '@/api/client';
import { logSecurityEvent } from '../lib/logEvent';
import { getImagePool } from '../lib/images';
import LogoBrand from '../components/pixlock/LogoBrand';
import AuthCard from '../components/pixlock/AuthCard';
import StepIndicator from '../components/pixlock/StepIndicator';
import POICanvas from '../components/pixlock/POICanvas';
import ImageSelector from '../components/pixlock/ImageSelector';
import ImageUploadOption from '../components/pixlock/ImageUploadOption';

const STEPS = ['Find Account', 'Security Question', 'New Visual Password', 'Done'];
const IMAGE_POOL = getImagePool();

export default function AccountRecovery() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [username, setUsername] = useState('');
  const [userRecord, setUserRecord] = useState(null);
  const [securityAnswer, setSecurityAnswer] = useState('');

  const [selectedImageIds, setSelectedImageIds] = useState([]);
  const [uploadedImages, setUploadedImages] = useState({});
  const [poiData, setPoiData] = useState({});
  const [currentImageIdx, setCurrentImageIdx] = useState(0);

  const allImages = [...IMAGE_POOL, ...Object.values(uploadedImages)];
  const selectedImages = allImages.filter(img => selectedImageIds.includes(img.id));
  const currentImage = selectedImages[currentImageIdx];
  const allPoisSet = selectedImages.length === 3 && selectedImages.every(img => poiData[img.id]);

  const handleFindAccount = async () => {
    setLoading(true);
    setError('');
    const users = await client.entities.PixLockUser.filter({ username: username.trim() });
    if (users.length === 0) {
      setError('No account found with that username.');
      setLoading(false);
      return;
    }
    const user = users[0];
    if (!user.security_question) {
      setError('This account has no security question set. Use the backup password recovery instead.');
      setLoading(false);
      return;
    }
    setUserRecord(user);
    setStep(1);
    setLoading(false);
  };

  const handleVerifyAnswer = async () => {
    setLoading(true);
    setError('');
    const normalizedInput = securityAnswer.trim().toLowerCase();
    const normalizedStored = (userRecord.security_answer || '').trim().toLowerCase();
    if (normalizedInput !== normalizedStored) {
      setError('Incorrect answer. Please try again.');
      setLoading(false);
      return;
    }
    setStep(2);
    setLoading(false);
  };

  const toggleImage = (id) => {
    setSelectedImageIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const handleImageUploaded = (imgObj) => {
    setUploadedImages(prev => ({ ...prev, [imgObj.id]: imgObj }));
    setSelectedImageIds(prev => prev.length < 3 ? [...prev, imgObj.id] : prev);
  };

  const handleReset = async () => {
    setLoading(true);
    setError('');
    const graphicalPassword = selectedImages.map(img => ({
      image_id: img.id,
      poi_x: poiData[img.id].x,
      poi_y: poiData[img.id].y,
      image_url: img.url,
    }));
    await client.entities.PixLockUser.update(userRecord.id, {
      graphical_password: graphicalPassword,
      login_attempts: 0,
      locked_until: null,
    });
    await logSecurityEvent(userRecord.username, 'password_reset', 'Visual password reset via security question');
    setStep(3);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="px-6 pt-6 pb-2 flex items-center justify-between">
        <LogoBrand size="sm" />
        <Link to="/sign-in" className="text-sm text-muted-foreground hover:text-foreground font-inter flex items-center gap-1 transition-colors">
          <ArrowLeft size={14} /> Back to Sign In
        </Link>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-2xl">
          {step < 3 && (
            <div className="mb-8">
              <StepIndicator steps={STEPS} currentStep={step} />
            </div>
          )}

          <AnimatePresence mode="wait">
            {/* Step 0 — Find account */}
            {step === 0 && (
              <motion.div key="s0" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <AuthCard className="max-w-md mx-auto">
                  <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                    <HelpCircle size={28} className="text-primary" />
                  </div>
                  <h2 className="font-nunito font-800 text-2xl text-foreground mb-1">Account Recovery</h2>
                  <p className="text-muted-foreground font-inter text-sm mb-6">Enter your username and we'll verify your identity via your security question.</p>

                  {error && (
                    <div className="flex items-start gap-2 text-destructive text-sm mb-4 bg-destructive/10 rounded-xl px-3 py-2 font-inter">
                      <AlertCircle size={14} className="shrink-0 mt-0.5" /> {error}
                    </div>
                  )}

                  <div className="space-y-4">
                    <div className="relative">
                      <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && username.trim() && handleFindAccount()}
                        placeholder="Your username"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring font-inter text-sm"
                      />
                    </div>
                    <button
                      onClick={handleFindAccount}
                      disabled={!username.trim() || loading}
                      className="w-full flex items-center justify-center gap-2 bg-primary text-white py-3 rounded-xl font-nunito font-700 text-base disabled:opacity-40 hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
                    >
                      {loading ? 'Searching…' : <>Find My Account <ArrowRight size={16} /></>}
                    </button>
                  </div>

                  <p className="mt-4 text-center text-sm text-muted-foreground font-inter">
                    Remember your backup password?{' '}
                    <Link to="/forgot-password" className="text-primary font-semibold hover:underline">Use that instead</Link>
                  </p>
                </AuthCard>
              </motion.div>
            )}

            {/* Step 1 — Answer security question */}
            {step === 1 && (
              <motion.div key="s1" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <AuthCard className="max-w-md mx-auto">
                  <h2 className="font-nunito font-800 text-2xl text-foreground mb-1">Security Question</h2>
                  <p className="text-muted-foreground font-inter text-sm mb-6">Answer the question you set during registration.</p>

                  {error && (
                    <div className="flex items-start gap-2 text-destructive text-sm mb-4 bg-destructive/10 rounded-xl px-3 py-2 font-inter">
                      <AlertCircle size={14} className="shrink-0 mt-0.5" /> {error}
                    </div>
                  )}

                  <div className="bg-secondary/50 rounded-2xl px-4 py-3 mb-4">
                    <p className="text-xs text-muted-foreground font-inter mb-1">Your question:</p>
                    <p className="text-sm font-semibold text-foreground font-inter">{userRecord?.security_question}</p>
                  </div>

                  <input
                    type="text"
                    value={securityAnswer}
                    onChange={e => setSecurityAnswer(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && securityAnswer.trim() && handleVerifyAnswer()}
                    placeholder="Your answer"
                    className="w-full px-4 py-3 rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring font-inter text-sm mb-4"
                  />

                  <div className="flex gap-3">
                    <button onClick={() => { setStep(0); setError(''); }} className="flex items-center gap-2 border border-border text-foreground px-5 py-2.5 rounded-xl font-inter font-medium hover:bg-muted transition-all text-sm">
                      <ArrowLeft size={14} /> Back
                    </button>
                    <button
                      onClick={handleVerifyAnswer}
                      disabled={!securityAnswer.trim() || loading}
                      className="flex-1 flex items-center justify-center gap-2 bg-primary text-white py-2.5 rounded-xl font-nunito font-700 text-base disabled:opacity-40 hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
                    >
                      {loading ? 'Verifying…' : <>Verify Answer <ArrowRight size={16} /></>}
                    </button>
                  </div>
                </AuthCard>
              </motion.div>
            )}

            {/* Step 2 — Set new visual password */}
            {step === 2 && (
              <motion.div key="s2" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <AuthCard>
                  {currentImageIdx === 0 && selectedImageIds.length < 3 ? (
                    <>
                      <h2 className="font-nunito font-800 text-2xl text-foreground mb-1">Pick 3 new images</h2>
                      <p className="text-muted-foreground font-inter text-sm mb-4">
                        These will become your new visual password.
                        <span className="ml-2 bg-secondary text-secondary-foreground text-xs px-2 py-0.5 rounded-full font-semibold">{selectedImageIds.length}/3</span>
                      </p>
                      <ImageUploadOption onUploaded={handleImageUploaded} disabled={selectedImageIds.length >= 3} />
                      <ImageSelector images={allImages} selectedIds={selectedImageIds} onToggle={toggleImage} maxSelect={3} />
                      <div className="flex gap-3 mt-6">
                        <button onClick={() => { setStep(1); setError(''); }} className="flex items-center gap-2 border border-border text-foreground px-5 py-2.5 rounded-xl font-inter font-medium hover:bg-muted transition-all text-sm">
                          <ArrowLeft size={14} /> Back
                        </button>
                        <button
                          onClick={() => setCurrentImageIdx(0)}
                          disabled={selectedImageIds.length !== 3}
                          className="flex-1 flex items-center justify-center gap-2 bg-primary text-white py-2.5 rounded-xl font-nunito font-700 text-base disabled:opacity-40 hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
                        >
                          Next: Set Points <ArrowRight size={16} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="font-nunito font-800 text-2xl text-foreground">Set your secret points</h2>
                        <span className="text-sm text-muted-foreground font-inter">Image {currentImageIdx + 1} of 3</span>
                      </div>

                      <div className="flex gap-2 mb-5">
                        {selectedImages.map((img, i) => (
                          <button key={img.id} onClick={() => setCurrentImageIdx(i)}
                            className={`relative flex-1 rounded-xl overflow-hidden border-2 transition-all ${i === currentImageIdx ? 'border-primary' : 'border-border'} ${poiData[img.id] ? 'ring-2 ring-accent ring-offset-1' : ''}`}
                            style={{ aspectRatio: '4/3' }}>
                            <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
                            {poiData[img.id] && (
                              <div className="absolute inset-0 bg-accent/20 flex items-center justify-center">
                                <CheckCircle size={20} className="text-accent" />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>

                      {currentImage && (
                        <POICanvas
                          imageUrl={currentImage.url}
                          imageLabel={currentImage.label}
                          poi={poiData[currentImage.id]}
                          onPoiSet={(poi) => setPoiData(prev => ({ ...prev, [currentImage.id]: poi }))}
                        />
                      )}

                      <div className="flex gap-3 mt-6">
                        <button
                          onClick={() => currentImageIdx > 0 ? setCurrentImageIdx(i => i - 1) : setSelectedImageIds([])}
                          className="flex items-center gap-2 border border-border text-foreground px-5 py-2.5 rounded-xl font-inter font-medium hover:bg-muted transition-all text-sm"
                        >
                          <ArrowLeft size={14} /> Back
                        </button>
                        {currentImageIdx < 2 ? (
                          <button
                            onClick={() => setCurrentImageIdx(i => i + 1)}
                            disabled={!poiData[currentImage?.id]}
                            className="flex-1 flex items-center justify-center gap-2 bg-primary text-white py-2.5 rounded-xl font-nunito font-700 text-base disabled:opacity-40 hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
                          >
                            Next Image <ArrowRight size={16} />
                          </button>
                        ) : (
                          <button
                            onClick={handleReset}
                            disabled={!allPoisSet || loading}
                            className="flex-1 flex items-center justify-center gap-2 bg-primary text-white py-2.5 rounded-xl font-nunito font-700 text-base disabled:opacity-40 hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
                          >
                            {loading ? 'Saving…' : <><ShieldCheck size={16} /> Save New Password</>}
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </AuthCard>
              </motion.div>
            )}

            {/* Step 3 — Done */}
            {step === 3 && (
              <motion.div key="s3" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                <AuthCard className="text-center">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                    className="w-20 h-20 bg-accent/15 rounded-full flex items-center justify-center mx-auto mb-5">
                    <CheckCircle size={40} className="text-accent" />
                  </motion.div>
                  <h2 className="font-nunito font-900 text-3xl text-foreground mb-2">Password reset! 🎉</h2>
                  <p className="text-muted-foreground font-inter mb-8">Your new visual password has been saved. Sign in to continue.</p>
                  <button onClick={() => navigate('/sign-in')}
                    className="w-full bg-primary text-white py-3 rounded-xl font-nunito font-700 text-base hover:bg-primary/90 transition-all shadow-md shadow-primary/20">
                    Sign in now
                  </button>
                </AuthCard>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}