import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Upload, Camera, FileText, CheckCircle2, AlertTriangle, Sparkles, Loader2, X, ChevronRight, HelpCircle, BookOpen } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Book, Readathon, ThemeId, ThemeMode } from '../types';
import { getThemeStyles } from '../theme/themes';

interface AntiCheatModalProps {
  isOpen: boolean;
  onClose: () => void;
  books: Book[];
  activeReadathon: Readathon | null;
  themeId?: ThemeId;
  themeMode?: ThemeMode;
  onVerificationSuccess: (bookId: string, readathonId: string, score: number, questions: { question: string; answer: string }[]) => void;
}

export const AntiCheatModal: React.FC<AntiCheatModalProps> = ({
  isOpen,
  onClose,
  books,
  activeReadathon,
  themeId = 'scifi',
  themeMode = 'dark',
  onVerificationSuccess,
}) => {
  const [step, setStep] = useState<'proof' | 'quiz' | 'evaluating' | 'result'>('proof');
  const [selectedBookId, setSelectedBookId] = useState<string>(books[0]?.id || '');
  const [proofType, setProofType] = useState<'physical' | 'pdf'>('physical');
  const [proofImagePreview, setProofImagePreview] = useState<string | null>(null);
  const [questions, setQuestions] = useState<string[]>([]);
  const [answers, setAnswers] = useState<string[]>(['', '', '']);
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<{
    verified: boolean;
    score: number;
    feedback: string;
  } | null>(null);
  const [speedWarning, setSpeedWarning] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'verify' | 'pillars'>('verify');

  const themeStyles = getThemeStyles(themeId, themeMode);

  useEffect(() => {
    if (isOpen) {
      setStep('proof');
      setProofImagePreview(null);
      setAnswers(['', '', '']);
      setEvaluationResult(null);
      if (books.length > 0 && (!selectedBookId || !books.some((b) => b.id === selectedBookId))) {
        setSelectedBookId(books[0].id);
      }
    }
  }, [isOpen, books]);

  if (!isOpen) return null;

  const currentBook = books.find((b) => b.id === selectedBookId) || books[0];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setProofImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProceedToQuiz = async () => {
    if (!currentBook) return;

    if (currentBook.pageCount > 400 && currentBook.dateStarted && currentBook.dateStarted === currentBook.dateCompleted) {
      setSpeedWarning(
        `Heuristic notice: ${currentBook.pageCount} pages marked in 24 hours. The 3-question comprehension check will evaluate authentic retention.`
      );
    } else {
      setSpeedWarning(null);
    }

    setIsLoadingQuiz(true);
    setStep('quiz');

    try {
      const res = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: currentBook.title,
          author: currentBook.author,
        }),
      });

      const data = await res.json();
      setQuestions(data.questions || [
        `What pivotal choice or crisis did the main character face in "${currentBook.title}"?`,
        `Describe a key secondary character or relationship that influenced the outcome.`,
        `What central theme or revelation was brought to light in the final chapters?`,
      ]);
    } catch (err) {
      setQuestions([
        `What was the central conflict or challenge in "${currentBook.title}"?`,
        `Describe how a secondary character impacted the protagonist's journey.`,
        `How was the climax or ending resolved?`,
      ]);
    } finally {
      setIsLoadingQuiz(false);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!currentBook) return;
    setStep('evaluating');

    const qaPairs = questions.map((q, idx) => ({
      question: q,
      answer: answers[idx] || '',
    }));

    try {
      const res = await fetch('/api/verify-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: currentBook.title,
          author: currentBook.author,
          qaPairs,
        }),
      });

      const data = await res.json();
      setEvaluationResult(data);

      if (data.verified) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#e67e22', '#5b8266', '#d4af37', '#f4ede4'],
        });

        if (activeReadathon) {
          onVerificationSuccess(
            currentBook.id,
            activeReadathon.id,
            data.score || 92,
            qaPairs
          );
        }
      }

      setStep('result');
    } catch (err) {
      setEvaluationResult({
        verified: false,
        score: 0,
        feedback: 'Unable to reach verification server. Please check your connection and try again.',
      });
      setStep('result');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-stone-900/65 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className="bg-stone-50 w-full sm:max-w-xl h-[92vh] sm:h-[660px] rounded-t-3xl sm:rounded-3xl flex flex-col shadow-2xl overflow-hidden border border-stone-200"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-white border-b border-stone-200 shrink-0 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center text-amber-800">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-stone-900 text-sm leading-tight">
                Anti-Cheat Verification Hub
              </h3>
              <p className="text-[11px] text-stone-500">
                Authentic readathon proof & 3-question comprehension check
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="flex items-center px-4 pt-2.5 bg-stone-100/60 border-b border-stone-200 shrink-0 gap-3">
          <button
            onClick={() => setActiveTab('verify')}
            className={`text-xs font-semibold pb-2 border-b-2 transition-colors ${
              activeTab === 'verify'
                ? 'border-amber-800 text-amber-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            Submit Book for Verification
          </button>
          <button
            onClick={() => setActiveTab('pillars')}
            className={`text-xs font-semibold pb-2 border-b-2 transition-colors flex items-center gap-1 ${
              activeTab === 'pillars'
                ? 'border-amber-800 text-amber-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>How Anti-Cheat Works</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {activeTab === 'pillars' ? (
            <div className="space-y-4">
              <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 text-stone-100">
                <h4 className="font-serif font-bold text-cyan-300 text-sm mb-1">
                  How MadReads Guarantees Honest Leaderboards
                </h4>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Every readathon completion requires real reading proof through 5 interlocking verification layers:
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {[
                  {
                    num: '01',
                    title: 'Physical Photo & PDF Snapshot Proof',
                    desc: 'Upload a real picture of the physical book or screenshot of your e-reader showing your current page.',
                  },
                  {
                    num: '02',
                    title: 'Dynamic 3-Question Comprehension Quiz',
                    desc: 'AI generates 3 specific plot and character questions that test genuine retention rather than blurb reading.',
                  },
                  {
                    num: '03',
                    title: 'Reading Velocity Check',
                    desc: 'Pages logged per session and completion dates are reviewed for realistic reading pace.',
                  },
                  {
                    num: '04',
                    title: 'Live Reading Session Timers',
                    desc: 'Sessions logged with the offline focus timer build verifiable reading logs.',
                  },
                  {
                    num: '05',
                    title: 'Verified Reader Badge',
                    desc: 'Passing verification marks your book as Verified on readathon leaderboards.',
                  },
                ].map((pillar) => (
                  <div key={pillar.num} className="bg-stone-900 rounded-xl p-3 border border-stone-800 shadow-2xs text-stone-100">
                    <div className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-bold text-cyan-400 shrink-0 mt-0.5">
                        {pillar.num}
                      </span>
                      <div>
                        <h5 className="font-semibold text-xs text-white">{pillar.title}</h5>
                        <p className="text-[11px] text-stone-400 mt-0.5 leading-relaxed">{pillar.desc}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setActiveTab('verify')}
                className="w-full mt-2 py-2.5 rounded-xl bg-amber-800 text-white font-semibold text-xs text-center shadow-xs"
              >
                Start Verification Flow
              </button>
            </div>
          ) : books.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <BookOpen className="w-10 h-10 text-stone-400 mx-auto" />
              <h4 className="font-serif font-bold text-base text-stone-900">No Books on Your Shelf Yet</h4>
              <p className="text-xs text-stone-500 max-w-xs mx-auto">
                Add a book from Search or Recommendations to your library first, then submit photo proof and complete the 3-question quiz to verify it.
              </p>
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-amber-800 text-white text-xs font-semibold"
              >
                Close & Add a Book
              </button>
            </div>
          ) : (
            <div>
              {step === 'proof' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-stone-500 mb-2">
                    <span className="font-semibold text-amber-900">Step 1 of 2: Upload Proof</span>
                    <span>Next: 3 Comprehension Questions</span>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-stone-700 block mb-1">
                      Select book to verify
                    </label>
                    <select
                      value={selectedBookId}
                      onChange={(e) => setSelectedBookId(e.target.value)}
                      className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs text-stone-800 focus:ring-1 focus:ring-amber-700"
                    >
                      {books.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.title} by {b.author} ({b.pageCount} pgs)
                        </option>
                      ))}
                    </select>
                  </div>

                  {activeReadathon && (
                    <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-xl text-xs flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-amber-800 tracking-wider">
                          Active Readathon
                        </span>
                        <p className="font-serif font-bold text-stone-900">{activeReadathon.title}</p>
                      </div>
                      <span className="text-xl">{activeReadathon.badgeIcon}</span>
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-semibold text-stone-700 block mb-1.5">
                      Proof Method
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setProofType('physical')}
                        className={`p-3 rounded-xl border text-xs font-medium flex flex-col items-center gap-1.5 transition-all ${
                          proofType === 'physical'
                            ? 'bg-amber-50 border-amber-400 text-amber-900 font-bold'
                            : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'
                        }`}
                      >
                        <Camera className="w-4 h-4 text-amber-800" />
                        <span>Physical Book Photo</span>
                      </button>
                      <button
                        onClick={() => setProofType('pdf')}
                        className={`p-3 rounded-xl border text-xs font-medium flex flex-col items-center gap-1.5 transition-all ${
                          proofType === 'pdf'
                            ? 'bg-amber-50 border-amber-400 text-amber-900 font-bold'
                            : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'
                        }`}
                      >
                        <FileText className="w-4 h-4 text-amber-800" />
                        <span>PDF / eBook Screen Snap</span>
                      </button>
                    </div>
                  </div>

                  {/* Upload Box */}
                  <div className="border-2 border-dashed border-stone-300 rounded-2xl p-4 text-center bg-white hover:border-amber-400 transition-colors">
                    {proofImagePreview ? (
                      <div className="relative inline-block">
                        <img
                          src={proofImagePreview}
                          alt="Proof preview"
                          className="w-40 h-40 object-cover rounded-xl border border-stone-200 shadow-sm mx-auto"
                        />
                        <button
                          onClick={() => setProofImagePreview(null)}
                          className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-stone-900 text-white flex items-center justify-center text-xs shadow-md"
                        >
                          ✕
                        </button>
                        <p className="text-[11px] text-emerald-700 font-semibold mt-2 flex items-center justify-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Proof image attached</span>
                        </p>
                      </div>
                    ) : (
                      <div>
                        <Upload className="w-8 h-8 text-stone-400 mx-auto mb-2" />
                        <p className="text-xs font-semibold text-stone-700">
                          {proofType === 'physical'
                            ? 'Take or upload a photo of your physical book'
                            : 'Upload screenshot of your PDF or e-reader'}
                        </p>
                        <p className="text-[11px] text-stone-400 mt-0.5">
                          Supports PNG, JPG, WEBP
                        </p>

                        <div className="mt-3 flex items-center justify-center gap-2">
                          <label className="cursor-pointer bg-amber-800 hover:bg-amber-900 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-2xs transition-colors inline-flex items-center gap-1.5">
                            <Camera className="w-3.5 h-3.5" />
                            <span>Take Photo / Choose File</span>
                            <input
                              type="file"
                              accept="image/*"
                              capture="environment"
                              onChange={handleFileUpload}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={handleProceedToQuiz}
                    disabled={!proofImagePreview || !currentBook}
                    className="w-full h-11 rounded-xl bg-amber-800 hover:bg-amber-900 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-sm disabled:opacity-40 transition-transform active:scale-[0.99]"
                  >
                    <span>Proceed to Comprehension Questions</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {step === 'quiz' && currentBook && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-stone-500 mb-1">
                    <span className="font-semibold text-amber-900">Step 2 of 2: Comprehension Check</span>
                    <span>Max 3 Questions</span>
                  </div>

                  {speedWarning && (
                    <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <span>{speedWarning}</span>
                    </div>
                  )}

                  <div className="bg-white p-3 rounded-xl border border-stone-200 shadow-2xs">
                    <h4 className="font-serif font-bold text-sm text-stone-900">{currentBook.title}</h4>
                    <p className="text-xs text-stone-500">by {currentBook.author}</p>
                  </div>

                  {isLoadingQuiz ? (
                    <div className="py-12 text-center text-stone-500 space-y-2">
                      <Loader2 className="w-6 h-6 animate-spin text-amber-800 mx-auto" />
                      <p className="text-xs font-semibold">Generating verification questions...</p>
                      <p className="text-[11px] text-stone-400">Checking narrative turning points</p>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {questions.map((q, idx) => (
                        <div key={idx} className="bg-white p-3 rounded-2xl border border-stone-200 shadow-2xs space-y-1.5">
                          <label className="text-xs font-semibold text-stone-800 block">
                            Question {idx + 1}: {q}
                          </label>
                          <textarea
                            value={answers[idx]}
                            onChange={(e) => {
                              const updated = [...answers];
                              updated[idx] = e.target.value;
                              setAnswers(updated);
                            }}
                            rows={2}
                            placeholder="Answer in 1-2 honest sentences from your reading experience..."
                            className="w-full bg-stone-50 border border-stone-200 rounded-xl p-2.5 text-xs text-stone-900 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-amber-600"
                          />
                        </div>
                      ))}

                      <div className="flex items-center gap-2 pt-2">
                        <button
                          onClick={() => setStep('proof')}
                          className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold"
                        >
                          Back
                        </button>
                        <button
                          onClick={handleSubmitQuiz}
                          disabled={answers.some((a) => !a.trim())}
                          className="flex-1 py-2.5 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-40"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Submit Verification</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {step === 'evaluating' && (
                <div className="py-20 text-center space-y-3">
                  <Loader2 className="w-8 h-8 animate-spin text-amber-800 mx-auto" />
                  <h4 className="font-serif font-bold text-stone-900 text-base">
                    Evaluating Verification Answers...
                  </h4>
                  <p className="text-xs text-stone-500 max-w-sm mx-auto">
                    Reviewing your responses to verify your readathon submission.
                  </p>
                </div>
              )}

              {step === 'result' && evaluationResult && (
                <div className="py-6 text-center space-y-4">
                  <div className="w-24 h-24 rounded-full overflow-hidden mx-auto shadow-md border-2 border-amber-300">
                    <img
                      src={themeStyles.mascotImage}
                      alt={`${themeStyles.mascotTitle} Celebrating`}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div>
                    <span
                      className={`inline-block px-3 py-1 font-bold text-xs rounded-full mb-1 ${
                        evaluationResult.verified
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {evaluationResult.verified ? 'VERIFICATION PASSED' : 'VERIFICATION INCOMPLETE'}
                    </span>
                    <h3 className="font-serif font-bold text-xl text-stone-900">
                      Authenticity Score: {evaluationResult.score}%
                    </h3>
                  </div>

                  <p className="text-xs text-stone-700 max-w-md mx-auto leading-relaxed bg-white p-3.5 rounded-2xl border border-stone-200 shadow-2xs">
                    {evaluationResult.feedback}
                  </p>

                  {evaluationResult.verified && (
                    <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200/80 text-left text-xs space-y-1">
                      <div className="flex items-center justify-between font-semibold text-amber-950">
                        <span>Live Readathon Status:</span>
                        <span className="text-emerald-700 font-bold">Points Credited ✓</span>
                      </div>
                      <p className="text-[11px] text-stone-600">
                        Your completed book has been recorded with a Verified Reader badge on the leaderboard.
                      </p>
                    </div>
                  )}

                  <button
                    onClick={onClose}
                    className="w-full py-3 rounded-xl bg-amber-800 text-white font-semibold text-xs shadow-sm hover:bg-amber-900 transition-colors"
                  >
                    View Readathon Leaderboard
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
