import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle, User, Lock, Eye, EyeOff } from 'lucide-react';
import { client } from '@/api/client';
import { sha256 } from '../lib/crypto';
import { getImagePool } from '../lib/images';
import LogoBrand from '../components/pixlock/LogoBrand';
import StepIndicator from '../components/pixlock/StepIndicator';
import AuthCard from '../components/pixlock/AuthCard';
import ImageSelector from '../components/pixlock/ImageSelector';
import POICanvas from '../components/pixlock/POICanvas';
import ImageUploadOption from '../components/pixlock/ImageUploadOption';

const STEPS = ['Account', 'Security Q', 'Pick Images', 'Set Points', 'Done'];

const SECURITY_QUESTIONS = [
  "What was the name of your first pet?",
  "What city were you born in?",
  "What is your mother's maiden name?",
  "What was the name of your first school?",
  "What is your favorite childhood movie?",
  "What street did you grow up on?",
];
const IMAGE_POOL = getImagePool();

export default function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [securityQuestion, setSecurityQuestion] = useState(SECURITY_QUESTIONS[0]);
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [selectedImageIds, setSelectedImageIds] = useState([]);
  const [poiData, setPoiData] = useState({});
  const [currentImageIdx, setCurrentImageIdx] = useState(0);
  const [uploadedImages, setUploadedImages] = useState({});

  const allImages = [...IMAGE_POOL, ...Object.values(uploadedImages)];
  const selectedImages = allImages.filter(img => selectedImageIds.includes(img.id));
  const currentImage = selectedImages[currentImageIdx];

  const toggleImage = (id) => {
    setSelectedImageIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const handleImageUploaded = (imgObj) => {
    setUploadedImages(prev => ({ ...prev, [imgObj.id]: imgObj }));
    setSelectedImageIds(prev => prev.length < 3 ? [...prev, imgObj.id] : prev);
  };

  const canProceedStep0 = username.trim().length >= 3 && password.length >= 4;
  const canProceedStep1 = securityAnswer.trim().length >= 2;
  const canProceedStep2 = selectedImageIds.length === 3;
  const allPoisSet = selectedImages.every(img => poiData[img.id]);

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const existing = await client.entities.PixLockUser.filter({ username: username.trim() });
      if (existing.length > 0) {
        setError('Username already taken. Please choose another.');
        setLoading(false);
        setStep(0);
        return;
      }

      const pwHash = await sha256(password);

      const graphicalPassword = selectedImages.map((img) => {
        const poi = poiData[img.id];
        return { image_id: img.id, poi_x: poi.x, poi_y: poi.y, image_url: img.url };
      });

      await client.entities.PixLockUser.create({
        username: username.trim(),
        password_hash: pwHash,
        graphical_password: graphicalPassword,
        security_question: securityQuestion,
        security_answer: securityAnswer.trim().toLowerCase(),
        login_attempts: 0,
        is_registered: true
      });

      setStep(4);
    } catch (e) {
      setError('Something went wrong. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="px-6 pt-6 pb-2 flex items-center justify-between">
        <LogoBrand size="sm" />
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground font-inter flex items-center gap-1 transition-colors">
          <ArrowLeft size={14} /> Back
        </Link>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-2xl">
          {step < 4 && (
            <div className="mb-8">
              <StepIndicator steps={STEPS} currentStep={step} />
            </div>
          )}

          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div key="step0" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <AuthCard>
                  <h2 className="font-nunito font-800 text-2xl text-foreground mb-1">Create your account</h2>
                  <p className="text-muted-foreground font-inter text-sm mb-6">Start by choosing a username and backup password.</p>

                  {error && <p className="text-destructive text-sm mb-4 font-inter">{error}</p>}

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-foreground font-inter mb-1.5">Username</label>
                      <div className="relative">
                        <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                          type="text"
                          value={username}
                          onChange={e => setUsername(e.target.value)}
                          placeholder="Choose a username"
                          className="w-full pl-10 pr-4 py-3 rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring font-inter text-sm"
                        />
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">Minimum 3 characters</p>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-foreground font-inter mb-1.5">Backup Password</label>
                      <div className="relative">
                        <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                          type={showPass ? 'text' : 'password'}
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                          placeholder="At least 4 characters"
                          className="w-full pl-10 pr-12 py-3 rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring font-inter text-sm"
                        />
                        <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                          {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => { setError(''); setStep(1); }}
                    disabled={!canProceedStep0}
                    className="mt-6 w-full flex items-center justify-center gap-2 bg-primary text-white py-3 rounded-xl font-nunito font-700 text-base disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
                  >
                    Next: Security Question <ArrowRight size={16} />
                  </button>

                  <p className="mt-4 text-center text-sm text-muted-foreground font-inter">
                    Already have an account?{' '}
                    <Link to="/sign-in" className="text-primary font-semibold hover:underline">Sign in</Link>
                  </p>
                </AuthCard>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="step1sq" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <AuthCard className="max-w-md mx-auto">
                  <h2 className="font-nunito font-800 text-2xl text-foreground mb-1">Security Question</h2>
                  <p className="text-muted-foreground font-inter text-sm mb-6">This will be used to recover your account if you forget your visual password.</p>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-foreground font-inter mb-1.5">Choose a question</label>
                      <select
                        value={securityQuestion}
                        onChange={e => setSecurityQuestion(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring font-inter text-sm"
                      >
                        {SECURITY_QUESTIONS.map(q => (
                          <option key={q} value={q}>{q}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-foreground font-inter mb-1.5">Your answer</label>
                      <input
                        type="text"
                        value={securityAnswer}
                        onChange={e => setSecurityAnswer(e.target.value)}
                        placeholder="Answer (case-insensitive)"
                        className="w-full px-4 py-3 rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring font-inter text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <button onClick={() => setStep(0)} className="flex items-center gap-2 border border-border text-foreground px-5 py-2.5 rounded-xl font-inter font-medium hover:bg-muted transition-all text-sm">
                      <ArrowLeft size={14} /> Back
                    </button>
                    <button
                      onClick={() => { setError(''); setStep(2); }}
                      disabled={!canProceedStep1}
                      className="flex-1 flex items-center justify-center gap-2 bg-primary text-white py-2.5 rounded-xl font-nunito font-700 text-base disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
                    >
                      Next: Choose Images <ArrowRight size={16} />
                    </button>
                  </div>
                </AuthCard>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <AuthCard>
                  <h2 className="font-nunito font-800 text-2xl text-foreground mb-1">Pick 3 images</h2>
                  <p className="text-muted-foreground font-inter text-sm mb-6">
                    These images will be your visual password. Choose ones you'll recognize.
                    <span className="ml-2 bg-secondary text-secondary-foreground text-xs px-2 py-0.5 rounded-full font-semibold">
                      {selectedImageIds.length}/3 selected
                    </span>
                  </p>

                  <ImageUploadOption onUploaded={handleImageUploaded} disabled={selectedImageIds.length >= 3} />
                  <ImageSelector images={allImages} selectedIds={selectedImageIds} onToggle={toggleImage} maxSelect={3} />

                  <div className="flex gap-3 mt-6">
                    <button onClick={() => setStep(1)} className="flex items-center gap-2 border border-border text-foreground px-5 py-2.5 rounded-xl font-inter font-medium hover:bg-muted transition-all text-sm">
                      <ArrowLeft size={14} /> Back
                    </button>
                    <button
                      onClick={() => { setCurrentImageIdx(0); setStep(3); }}
                      disabled={!canProceedStep2}
                      className="flex-1 flex items-center justify-center gap-2 bg-primary text-white py-2.5 rounded-xl font-nunito font-700 text-base disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
                    >
                      Next: Set Secret Points <ArrowRight size={16} />
                    </button>
                  </div>
                </AuthCard>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <AuthCard>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-nunito font-800 text-2xl text-foreground">Set your secret point</h2>
                    <span className="text-sm text-muted-foreground font-inter">Image {currentImageIdx + 1} of 3</span>
                  </div>

                  <div className="flex gap-2 mb-5">
                    {selectedImages.map((img, i) => (
                      <button
                        key={img.id}
                        onClick={() => setCurrentImageIdx(i)}
                        className={`relative flex-1 rounded-xl overflow-hidden border-2 transition-all ${
                          i === currentImageIdx ? 'border-primary' : 'border-border'
                        } ${poiData[img.id] ? 'ring-2 ring-accent ring-offset-1' : ''}`}
                        style={{ aspectRatio: '4/3' }}
                      >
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
                      onClick={() => currentImageIdx > 0 ? setCurrentImageIdx(i => i - 1) : setStep(2)}
                      className="flex items-center gap-2 border border-border text-foreground px-5 py-2.5 rounded-xl font-inter font-medium hover:bg-muted transition-all text-sm"
                    >
                      <ArrowLeft size={14} /> Back
                    </button>
                    {currentImageIdx < 2 ? (
                      <button
                        onClick={() => setCurrentImageIdx(i => i + 1)}
                        disabled={!poiData[currentImage?.id]}
                        className="flex-1 flex items-center justify-center gap-2 bg-primary text-white py-2.5 rounded-xl font-nunito font-700 text-base disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
                      >
                        Next Image <ArrowRight size={16} />
                      </button>
                    ) : (
                      <button
                        onClick={handleSubmit}
                        disabled={!allPoisSet || loading}
                        className="flex-1 flex items-center justify-center gap-2 bg-primary text-white py-2.5 rounded-xl font-nunito font-700 text-base disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
                      >
                        {loading ? 'Creating account…' : 'Create Account'}
                        {!loading && <CheckCircle size={16} />}
                      </button>
                    )}
                  </div>
                </AuthCard>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="step4" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                <AuthCard className="text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                    className="w-20 h-20 bg-accent/15 rounded-full flex items-center justify-center mx-auto mb-5"
                  >
                    <CheckCircle size={40} className="text-accent" />
                  </motion.div>
                  <h2 className="font-nunito font-900 text-3xl text-foreground mb-2">You're all set! 🎉</h2>
                  <p className="text-muted-foreground font-inter mb-8">
                    Your PixLock visual password has been created. Next time, just recognise your images and tap your secret points.
                  </p>
                  <button
                    onClick={() => navigate('/sign-in')}
                    className="w-full bg-primary text-white py-3 rounded-xl font-nunito font-700 text-base hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
                  >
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