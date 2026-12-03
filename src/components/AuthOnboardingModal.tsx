import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Shield, X, Loader2, User } from 'lucide-react';
import { MadReadsLogo } from './MadReadsLogo';
import { UserProfile } from '../types';
import { auth, googleProvider, signInWithPopup, isOfficialAdminEmail } from '../services/firebase';
import { mascotHearth } from '../assets/images';

interface AuthOnboardingModalProps {
  isOpen: boolean;
  canClose?: boolean;
  onClose?: () => void;
  onComplete: (profile: Partial<UserProfile>) => void;
}

export const AuthOnboardingModal: React.FC<AuthOnboardingModalProps> = ({
  isOpen,
  canClose = false,
  onClose,
  onComplete,
}) => {
  const [step, setStep] = useState<'method' | 'otp' | 'questionnaire'>('method');
  const [authMethod, setAuthMethod] = useState<'google' | 'email' | 'phone'>('google');
  const [displayNameInput, setDisplayNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('749215');
  const [selectedGenres, setSelectedGenres] = useState<string[]>(['Sci-Fi & Cyberpunk', 'Non-Fiction & Tech']);
  const [dailyGoalPages, setDailyGoalPages] = useState<number>(15);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep('method');
      setAuthError(null);
      setOtpInput('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const availableGenres = [
    'Sci-Fi & Cyberpunk',
    'Thrillers & Mystery',
    'High Fantasy',
    'Non-Fiction & Tech',
    'Philosophy & Mindset',
    'Literary Classics',
    'Manga & Graphic Novels',
    'Horror & Dark Fiction',
    'Historical Fiction',
    'Space Opera',
  ];

  const handleStartEmailOrPhone = (type: 'email' | 'phone') => {
    setAuthMethod(type);
    setAuthError(null);
    setIsLoading(true);
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);

    setTimeout(() => {
      setIsLoading(false);
      setStep('otp');
    }, 450);
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;
      const realName = fbUser.displayName || fbUser.email?.split('@')[0] || 'Reader';
      const realEmail = fbUser.email || '';

      setDisplayNameInput(realName);
      setEmailInput(realEmail);
      setPhotoUrl(fbUser.photoURL || undefined);
      setAuthMethod('google');
      setIsLoading(false);
      setStep('questionnaire');
    } catch (err: any) {
      console.warn('Google sign-in popup error:', err);
      setAuthError('Google popup was closed or blocked in preview. You can retry Google Sign-In or enter your name & email below.');
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = () => {
    if (!otpInput || otpInput.trim() !== generatedOtp) {
      setAuthError('Verification code does not match. Please enter the 6-digit code shown above.');
      return;
    }
    setAuthError(null);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setStep('questionnaire');
    }, 350);
  };

  const handleFinishOnboarding = () => {
    const finalEmail = emailInput.trim();
    const finalName = displayNameInput.trim() || (finalEmail ? finalEmail.split('@')[0] : 'Reader');
    const isAdmin = isOfficialAdminEmail(finalEmail);
    const handleName = `@${finalName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'reader'}`;

    const profile: Partial<UserProfile> = {
      id: auth.currentUser?.uid || `u-${Date.now()}`,
      name: finalName,
      handle: isAdmin ? '@madreads_official' : handleName,
      email: finalEmail,
      phone: phoneInput || undefined,
      isOfficialAdmin: isAdmin,
      avatar: isAdmin ? '👑' : '🐛',
      photoUrl: photoUrl || auth.currentUser?.photoURL || undefined,
      readingInterests: selectedGenres,
      currentStreak: 0,
      longestStreak: 0,
      points: 50,
      totalBooksRead: 0,
      totalPagesRead: 0,
      badgesObtained: ['badge-welcome'],
      followedUserIds: [],
    };
    onComplete(profile);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.94 }}
        className="w-full max-w-md bg-stone-900 border border-stone-800 rounded-3xl p-6 text-stone-100 shadow-2xl overflow-y-auto max-h-[92vh] relative"
      >
        {canClose && onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 flex items-center justify-center text-stone-400 hover:text-white transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Step 1: Login Method */}
        {step === 'method' && (
          <div className="space-y-4">
            <div className="text-center space-y-2">
              <div className="flex justify-center mb-1">
                <MadReadsLogo size={46} />
              </div>
              <h2 className="font-serif font-bold text-2xl text-white">
                Welcome to MadReads
              </h2>
              <p className="text-xs text-stone-400 max-w-xs mx-auto">
                A community-based book tracking sanctuary. Track reading, join live readathons, and connect with verified readers.
              </p>
            </div>

            {authError && (
              <div className="p-3 bg-amber-950/60 border border-amber-800/80 rounded-2xl text-xs text-amber-200">
                {authError}
              </div>
            )}

            <div className="space-y-3 pt-1">
              {/* Google Button */}
              <button
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-2xl bg-white hover:bg-stone-100 text-stone-900 font-semibold text-xs flex items-center justify-center gap-3 transition-colors shadow-sm disabled:opacity-50"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-stone-600" />
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                )}
                <span>Continue with Google</span>
              </button>

              {/* Real Name Input */}
              <div>
                <label className="text-[11px] font-semibold text-stone-400 block mb-1">
                  Your Name or Reading Alias
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 absolute left-3 top-3 text-stone-500" />
                  <input
                    type="text"
                    value={displayNameInput}
                    onChange={(e) => setDisplayNameInput(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full bg-stone-800 border border-stone-700 rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder:text-stone-500 focus:outline-hidden focus:ring-1 focus:ring-cyan-500"
                  />
                </div>
              </div>

              {/* Email Form */}
              <div>
                <label className="text-[11px] font-semibold text-stone-400 block mb-1">
                  Your Email Address
                </label>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="you@example.com"
                    className="flex-1 bg-stone-800 border border-stone-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-stone-500 focus:outline-hidden focus:ring-1 focus:ring-cyan-500"
                  />
                  <button
                    onClick={() => handleStartEmailOrPhone('email')}
                    disabled={!emailInput.includes('@') || !displayNameInput.trim()}
                    className="px-3.5 py-2 rounded-xl bg-stone-700 hover:bg-stone-600 disabled:opacity-40 text-white font-semibold text-xs transition-colors shrink-0"
                  >
                    Send OTP
                  </button>
                </div>
              </div>

              {/* Phone Form */}
              <div>
                <label className="text-[11px] font-semibold text-stone-400 block mb-1">
                  Or Phone Number
                </label>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="flex-1 bg-stone-800 border border-stone-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-stone-500 focus:outline-hidden focus:ring-1 focus:ring-cyan-500"
                  />
                  <button
                    onClick={() => handleStartEmailOrPhone('phone')}
                    disabled={phoneInput.trim().length < 7 || !displayNameInput.trim()}
                    className="px-3.5 py-2 rounded-xl bg-stone-700 hover:bg-stone-600 disabled:opacity-40 text-white font-semibold text-xs transition-colors shrink-0"
                  >
                    SMS OTP
                  </button>
                </div>
              </div>
            </div>

            {/* Official Support & Admin notice */}
            <div className="pt-3 border-t border-stone-800 text-center">
              <p className="text-[11px] text-stone-400">
                Verification notifications from{' '}
                <span className="text-cyan-400 font-mono font-medium">vmadlabs@gmail.com</span>
              </p>
              <p className="text-[10px] text-stone-500 mt-0.5">
                Feedback & Customer Support: <span className="text-stone-300">vmadlabs@gmail.com</span>
              </p>
            </div>
          </div>
        )}

        {/* Step 2: Verification OTP */}
        {step === 'otp' && (
          <div className="space-y-4">
            <div className="text-center space-y-1.5">
              <div className="w-10 h-10 rounded-2xl bg-cyan-950 border border-cyan-800 text-cyan-400 flex items-center justify-center mx-auto">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-bold text-lg text-white">Enter Verification OTP</h3>
              <p className="text-xs text-stone-400">
                {authMethod === 'email'
                  ? `Verification for ${emailInput}`
                  : `SMS code for ${phoneInput}`}
              </p>
            </div>

            {authError && (
              <div className="p-2.5 bg-rose-950/60 border border-rose-800/80 rounded-xl text-xs text-rose-200">
                {authError}
              </div>
            )}

            {/* One-time verification code */}
            <div className="p-3 bg-stone-800/80 rounded-xl border border-stone-700 text-xs text-stone-300 flex items-center justify-between">
              <span>Verification Code:</span>
              <span className="font-mono font-bold text-cyan-400 text-sm tracking-wider">
                {generatedOtp}
              </span>
              <button
                onClick={() => setOtpInput(generatedOtp)}
                className="text-[10px] text-stone-400 hover:text-white underline"
              >
                Auto-fill
              </button>
            </div>

            <div>
              <input
                type="text"
                maxLength={6}
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                placeholder="6-digit code"
                className="w-full text-center font-mono text-xl tracking-widest bg-stone-800 border border-stone-700 rounded-xl py-3 text-white focus:outline-hidden focus:ring-1 focus:ring-cyan-500"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setAuthError(null);
                  setStep('method');
                }}
                className="px-4 py-2.5 rounded-xl bg-stone-800 text-stone-400 hover:text-white text-xs font-semibold"
              >
                Back
              </button>
              <button
                onClick={handleVerifyOtp}
                disabled={otpInput.trim().length < 6}
                className="flex-1 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs flex items-center justify-center gap-2 disabled:opacity-40"
              >
                <span>Verify & Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Reading Alignment Questionnaire */}
        {step === 'questionnaire' && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 pb-2 border-b border-stone-800">
              <div className="w-12 h-12 rounded-2xl overflow-hidden border border-stone-700 bg-stone-800 shrink-0">
                <img
                  src={photoUrl || mascotHearth}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-serif font-bold text-sm text-white truncate">
                    Welcome, {displayNameInput || 'Reader'}!
                  </h3>
                  {isOfficialAdminEmail(emailInput) && (
                    <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[9px] font-bold">
                      OFFICIAL
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-stone-400">
                  Select your reading tastes to personalize your library & recommendations.
                </p>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-300 block mb-2">
                1. Select genres & topics you love (Pick 1 or more):
              </label>
              <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
                {availableGenres.map((g) => {
                  const isSelected = selectedGenres.includes(g);
                  return (
                    <button
                      key={g}
                      onClick={() => {
                        setSelectedGenres((prev) =>
                          isSelected ? prev.filter((item) => item !== g) : [...prev, g]
                        );
                      }}
                      className={`text-[11px] font-medium px-3 py-1.5 rounded-xl border transition-colors ${
                        isSelected
                          ? 'bg-cyan-600/30 border-cyan-500 text-cyan-200 font-semibold'
                          : 'bg-stone-800/80 border-stone-700 text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-300 block mb-1.5">
                2. Daily Reading Target:
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[5, 15, 30, 50].map((num) => (
                  <button
                    key={num}
                    onClick={() => setDailyGoalPages(num)}
                    className={`py-2 rounded-xl text-xs font-mono font-bold border transition-colors ${
                      dailyGoalPages === num
                        ? 'bg-cyan-600 text-white border-cyan-500'
                        : 'bg-stone-800 text-stone-400 border-stone-700'
                    }`}
                  >
                    {num} pgs
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleFinishOnboarding}
              disabled={selectedGenres.length === 0}
              className="w-full mt-3 py-3 rounded-2xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white font-bold text-xs shadow-lg transition-transform active:scale-[0.99] flex items-center justify-center gap-2"
            >
              <span>Enter MadReads</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};
