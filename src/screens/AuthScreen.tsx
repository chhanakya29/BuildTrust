import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, Mail, User, ArrowLeft, CheckCircle2, Upload, Camera, FileText, Check, ShieldCheck, Lock } from 'lucide-react';
import { cn } from '../lib/utils';
import { loginWithOTP, loginWithGoogle } from '../../utils/supabase';
import { MOCK_WORKERS } from '../constants/mockData';

interface AuthScreenProps {
  role: 'customer' | 'worker';
  onBack: () => void;
  onComplete: () => void;
}

export default function AuthScreen({ role, onBack, onComplete }: AuthScreenProps) {
  const [step, setStep] = React.useState<'signup' | 'worker-details'>('signup');
  const [authMode, setAuthMode] = React.useState<'signup' | 'login'>('signup');
  const [email, setEmail] = React.useState('');
  const [name, setName] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [authMessage, setAuthMessage] = React.useState('');
  const [authError, setAuthError] = React.useState('');

  // Forgot password states
  const [forgotPasswordState, setForgotPasswordState] = React.useState(false);
  const [forgotEmail, setForgotEmail] = React.useState('');

  // Worker KYC Specific Sub-steps
  const [kycStep, setKycStep] = React.useState<'docs' | 'selfie' | 'skills'>('docs');
  
  // Doc Upload local states
  const [docType, setDocType] = React.useState<'Aadhaar' | 'PAN'>('Aadhaar');
  const [docFile, setDocFile] = React.useState<File | null>(null);
  const [docFileUploaded, setDocFileUploaded] = React.useState(false);
  const [docFileBase64, setDocFileBase64] = React.useState<string>('');
  const [licenseFile, setLicenseFile] = React.useState<File | null>(null);
  const [licenseUploaded, setLicenseUploaded] = React.useState(false);
  const [licenseFileBase64, setLicenseFileBase64] = React.useState<string>('');
  const [documentError, setDocumentError] = React.useState('');
  const docInputRef = React.useRef<HTMLInputElement>(null);
  const licenseInputRef = React.useRef<HTMLInputElement>(null);

  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [stream, setStream] = React.useState<MediaStream | null>(null);
  const [isCameraActive, setIsCameraActive] = React.useState(false);
  const [cameraError, setCameraError] = React.useState('');

  // Selfie capture local states
  const [isCapturing, setIsCapturing] = React.useState(false);
  const [selfieCaptured, setSelfieCaptured] = React.useState(false);
  const [selfieUrl, setSelfieUrl] = React.useState('');

  // Worker chosen multiple categories state
  const [selectedWorkerCategories, setSelectedWorkerCategories] = React.useState<string[]>(['Mestri / Masons']);

  // Additional worker info
  const [experience, setExperience] = React.useState('8');
  const [dailyRate, setDailyRate] = React.useState('750');
  const [cityArea, setCityArea] = React.useState('Noida, UP');

  const saveCredentials = (userEmail: string, userPass: string, userName: string, userPhone: string = '') => {
    try {
      const saved = localStorage.getItem('bt_registered_users');
      const users = saved ? JSON.parse(saved) : [];
      const existingIdx = users.findIndex((u: any) => 
        u.email.trim().toLowerCase() === userEmail.trim().toLowerCase() && 
        u.role === role
      );
      if (existingIdx === -1) {
        users.push({
          email: userEmail,
          password: userPass,
          name: userName,
          phone: userPhone,
          role,
          kycCompleted: role === 'worker' ? false : true,
          createdAt: new Date().toISOString(),
          authMethod: 'portal'
        });
      } else {
        users[existingIdx] = {
          ...users[existingIdx],
          name: userName || users[existingIdx].name,
          phone: userPhone || users[existingIdx].phone,
          password: userPass || users[existingIdx].password,
          createdAt: users[existingIdx].createdAt || new Date().toISOString(),
          authMethod: users[existingIdx].authMethod || 'portal'
        };
      }
      localStorage.setItem('bt_registered_users', JSON.stringify(users));
    } catch (e) {
      console.error(e);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMessage('');
    setAuthError('');

    if (!email) {
      setAuthError('Please enter a valid email address!');
      return;
    }

    setIsSubmitting(true);
    try {
      saveCredentials(email, password || 'trust123', name || email.split('@')[0], phone);
      localStorage.setItem('bt_user_role', role);
      localStorage.setItem(role === 'worker' ? 'bt_current_worker_email' : 'bt_current_customer_email', email);
      if (role === 'worker') {
        setStep('worker-details');
      } else {
        processReferralVerification(email);
        onComplete();
      }
    } catch (error: any) {
      setAuthError(error?.message || 'Unable to complete signup. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      alert("Please enter both your registered email and password.");
      return;
    }
    
    const saved = localStorage.getItem('bt_registered_users');
    const users = saved ? JSON.parse(saved) : [];
    const found = users.find((u: any) => 
      u.email.trim().toLowerCase() === email.trim().toLowerCase() && 
      u.role === role
    );
    
    if (found) {
      if (found.password === password) {
        processReferralVerification(email);
        alert(`Successfully logged in! Welcome back, ${found.name || email}!`);
        localStorage.setItem(role === 'worker' ? 'bt_current_worker_email' : 'bt_current_customer_email', email);
        if (role === 'worker' && !found.kycCompleted) {
          setStep('worker-details');
        } else {
          localStorage.setItem('bt_user_role', role);
          onComplete();
        }
      } else {
        alert("Incorrect password! Please try again or click 'Forgot Password'.");
      }
    } else {
      alert(`No account found with specified email "${email}". Auto-onboarding you under Noida safe registries with your password.`);
      saveCredentials(email, password, name || email.split('@')[0], phone);
      localStorage.setItem(role === 'worker' ? 'bt_current_worker_email' : 'bt_current_customer_email', email);
      processReferralVerification(email);
      if (role === 'worker') {
        setStep('worker-details');
      } else {
        localStorage.setItem('bt_user_role', role);
        onComplete();
      }
    }
  };

  const handleGoogleLoginSimulate = async () => {
    setAuthMessage('');
    setAuthError('');
    setIsSubmitting(true);

    try {
      await loginWithGoogle();
      localStorage.setItem('bt_user_role', role);
      setAuthMessage('Redirecting to Google sign in...');
    } catch (error: any) {
      setAuthError(error?.message || 'Google login failed. Please try again.');
      setIsSubmitting(false);
    }
  };

  const processReferralVerification = (userEmail: string) => {
    if (!userEmail) return;
    try {
      const pendingStr = localStorage.getItem('bt_pending_referrals');
      if (pendingStr) {
        const referrals = JSON.parse(pendingStr);
        const index = referrals.findIndex((r: any) => 
          r.email && r.email.trim().toLowerCase() === userEmail.trim().toLowerCase() && r.status === 'pending'
        );
        if (index !== -1) {
          const ref = referrals[index];
          ref.status = 'claimed';
          localStorage.setItem('bt_pending_referrals', JSON.stringify(referrals));

          // Now, credit the referrer!
          if (ref.referrerRole === 'customer') {
            // Credit Customer Wallet
            const customerWalletBalanceStr = localStorage.getItem('bt_customer_wallet_balance') || '5000';
            const currentBal = parseFloat(customerWalletBalanceStr);
            const newBal = currentBal + ref.amount;
            localStorage.setItem('bt_customer_wallet_balance', String(newBal));

            // Also add the transaction to Customer's ledger
            const savedTx = localStorage.getItem('bt_customer_transactions');
            let txs = savedTx ? JSON.parse(savedTx) : [];
            const newTx = {
               id: 'tx-ref-' + Date.now().toString().slice(-4),
               type: 'deposit',
               desc: `Referral Cashback Bonus: Friend (${userEmail}) Registered!`,
               amount: ref.amount,
               date: new Date().toISOString().split('T')[0],
               status: 'Processed'
            };
            txs = [newTx, ...txs];
            localStorage.setItem('bt_customer_transactions', JSON.stringify(txs));
            
            alert(`🎉 Referral link verified! Since you were referred by a customer, ₹${ref.amount} cashback has been successfully credited directly to the referrer's wallet!`);
          } else if (ref.referrerRole === 'worker') {
            // Credit Worker Ledger
            const savedPayouts = localStorage.getItem('bt_worker_payouts');
            let payouts = savedPayouts ? JSON.parse(savedPayouts) : [
              { id: 'pay1', customer: 'Amit Sharma', date: '2026-06-14', amount: 3500, type: 'Wages Released', desc: 'Secure Escrow matching for Senior Mason' },
              { id: 'pay2', customer: 'Vijay Kumar', date: '2026-06-11', amount: 4200, type: 'Wages Released', desc: 'Completed masonry upgrade' },
              { id: 'pay3', customer: 'Rajesh Nair', date: '2026-06-08', amount: 250, type: 'Referral Cashback', desc: 'Verified onboarding code verified by Admin' },
              { id: 'pay4', customer: 'Preeti Singh', date: '2026-06-02', amount: 4500, type: 'Wages Released', desc: 'Double reinforcement wall project' }
            ];
            
            const newPayout = {
              id: 'ref-' + Date.now().toString().slice(-4),
              customer: `Referral: ${ref.friendName || 'Friend'}'s Onboarding`,
              date: new Date().toISOString().split('T')[0],
              amount: ref.amount,
              type: 'Referral Cashback',
              desc: `Bonus earned! Your referred fried (${userEmail}) joined the platform.`
            };
            payouts = [newPayout, ...payouts];
            localStorage.setItem('bt_worker_payouts', JSON.stringify(payouts));

            alert(`🎉 Referral link verified! Since you were referred by a helper, ₹${ref.amount} cashback has been successfully credited directly to the referrer's payouts log!`);
          }
        }
      }
    } catch (err) {
      console.error("Error processing referral verification:", err);
    }
  };

  // Simulate Document drops
  const handleSimulateDocUpload = () => {
    docInputRef.current?.click();
  };

  const handleDocFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validTypes = ['image/jpeg', 'image/png', 'application/pdf'];
      const maxSize = 5 * 1024 * 1024; // 5MB
      
      if (!validTypes.includes(file.type)) {
        setDocumentError('Please upload a valid image (JPG/PNG) or PDF file');
        return;
      }
      if (file.size > maxSize) {
        setDocumentError('File size must be less than 5MB');
        return;
      }
      
      setDocFile(file);
      setDocFileUploaded(true);
      setDocumentError('');

      // Convert to Base64
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setDocFileBase64(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSimulateLicenseUpload = () => {
    licenseInputRef.current?.click();
  };

  const handleLicenseFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validTypes = ['image/jpeg', 'image/png', 'application/pdf'];
      const maxSize = 5 * 1024 * 1024; // 5MB
      
      if (!validTypes.includes(file.type)) {
        setDocumentError('Please upload a valid image (JPG/PNG) or PDF file');
        return;
      }
      if (file.size > maxSize) {
        setDocumentError('File size must be less than 5MB');
        return;
      }
      
      setLicenseFile(file);
      setLicenseUploaded(true);
      setDocumentError('');

      // Convert to Base64
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setLicenseFileBase64(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setIsCameraActive(true);
      setCameraError('');
    } catch (err) {
      console.error("Camera access error:", err);
      setCameraError('Could not access camera. Please allow camera permissions or click simulate.');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCameraActive(false);
  };

  React.useEffect(() => {
    if (step === 'worker-details' && kycStep === 'selfie' && !selfieCaptured) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [step, kycStep, selfieCaptured]);

  const captureSelfie = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setSelfieUrl(dataUrl);
        setSelfieCaptured(true);
        stopCamera();
      }
    }
  };

  const captureMockSelfie = () => {
    setIsCapturing(true);
    setTimeout(() => {
      setSelfieCaptured(true);
      setSelfieUrl('https://images.unsplash.com/photo-1540560485458-3470b4752ef1?w=400&h=400&fit=crop');
      setIsCapturing(false);
    }, 1000);
  };

  return (
    <div id="auth-screen-container" className="flex flex-col h-full bg-white select-none">
      
      {/* Back & Step headers */}
      <div className="px-6 pt-8 pb-4 flex items-center justify-between border-b border-slate-50">
        <div className="flex items-center gap-4">
          <button 
            type="button"
            onClick={() => {
              if (forgotPasswordState) {
                setForgotPasswordState(false);
              } else if (authMode === 'login') {
                setAuthMode('signup');
              } else if (step === 'worker-details') {
                setStep('signup');
              } else {
                onBack();
              }
            }} 
            className="p-2 -ml-2 rounded-full hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-slate-900" />
          </button>
          <div>
            <h2 className="text-lg font-black text-slate-900">
              {forgotPasswordState 
                ? 'Forgot Password Recovery' 
                : authMode === 'login' 
                  ? 'Account Login' 
                  : step === 'signup' 
                    ? 'Create Account' 
                    : 'Worker Profile Details'}
            </h2>
            {step === 'worker-details' && !forgotPasswordState && authMode === 'signup' && (
              <p className="text-[10px] text-primary font-bold uppercase tracking-wider">
                Step: {kycStep === 'docs' ? '1. Documents' : kycStep === 'selfie' ? '2. Live Selfie' : '3. Professional Skills'}
              </p>
            )}
          </div>
        </div>

        {/* Small Progress Dots */}
        <div className="flex gap-1">
          <div className={cn("w-2 h-2 rounded-full", step === 'signup' && !forgotPasswordState && authMode === 'signup' ? "bg-primary w-4" : "bg-slate-200")} />
          <div className={cn("w-2 h-2 rounded-full", step === 'worker-details' && !forgotPasswordState && authMode === 'signup' ? "bg-primary w-4" : "bg-slate-200")} />
        </div>
      </div>

      <div className="flex-1 px-6 py-6 overflow-y-auto">
        <AnimatePresence mode="wait">
          
           {/* FORGOT PASSWORD FORM */}
          {forgotPasswordState ? (
            <motion.form
              key="forgot-password"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (!forgotEmail) {
                  alert("Please enter your registered email address.");
                  return;
                }
                alert(`Password reset instructions have been sent to ${forgotEmail}. For immediate test authorization, your account password has been temporarily reset to "trust123"!`);
                setForgotPasswordState(false);
                setAuthMode('login');
                setEmail(forgotEmail);
                setPassword('trust123');
              }}
              className="space-y-6"
            >
              <div className="text-center pb-2">
                <span className="text-[10px] bg-amber-500/10 text-amber-600 font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                  Password Recovery System
                </span>
                <p className="text-xs text-slate-500 mt-2 font-medium">
                  Enter your registered email below to receive a temporary recovery passcode.
                </p>
              </div>

              <div className="space-y-4">
                <Input 
                  label="Registered Email Address" 
                  placeholder="name@gmail.com" 
                  icon={<Mail className="w-5 h-5 text-slate-400" />} 
                  type="email"
                  value={forgotEmail}
                  onChange={(e: any) => setForgotEmail(e.target.value)}
                  required
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-primary text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-primary/20 hover:bg-primary/95 active:scale-95 transition-all text-center uppercase tracking-wider"
              >
                Send Recovery Email & Reset
              </button>

              <button 
                type="button"
                onClick={() => setForgotPasswordState(false)}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-2xl font-bold text-sm transition-all"
              >
                Back to Sign In
              </button>
            </motion.form>
          ) : authMode === 'login' ? (
            /* ACCOUNT LOGIN FORM */
            <motion.form
              key="login"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleLoginSubmit}
              className="space-y-6"
            >
              <div className="text-center pb-2">
                <span className="text-[10px] bg-primary/10 text-primary font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                  Secure Access Portal
                </span>
                <p className="text-xs text-slate-500 mt-2 font-medium">
                  Enter your registered credentials to access your verified profile.
                </p>
                {(authMessage || authError) && (
                  <div className="mt-4 space-y-2">
                    {authMessage && <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-2xl px-4 py-3">{authMessage}</div>}
                    {authError && <div className="text-sm text-rose-700 bg-rose-50 border border-rose-100 rounded-2xl px-4 py-3">{authError}</div>}
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <Input 
                  label="Registered Email Address" 
                  placeholder="name@gmail.com" 
                  icon={<Mail className="w-5 h-5 text-slate-400" />} 
                  type="email"
                  value={email}
                  onChange={(e: any) => setEmail(e.target.value)}
                  required
                />
                
                <Input 
                  label="Secret Password" 
                  placeholder="••••••••" 
                  icon={<Lock className="w-5 h-5 text-slate-400" />} 
                  type="password"
                  value={password}
                  onChange={(e: any) => setPassword(e.target.value)}
                  required
                />

                <div className="text-right">
                  <button 
                    type="button" 
                    onClick={() => {
                      setForgotEmail(email);
                      setForgotPasswordState(true);
                    }} 
                    className="text-xs text-primary font-bold hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
              </div>

              <button 
                type="submit"
                disabled={isSubmitting}
                className={cn(
                  "w-full py-4 rounded-2xl font-bold text-lg shadow-lg shadow-primary/20 active:scale-95 transition-all text-center uppercase tracking-wider",
                  isSubmitting
                    ? "bg-slate-300 text-slate-600 cursor-not-allowed"
                    : "bg-primary text-white hover:bg-primary/95"
                )}
              >
                {isSubmitting ? 'Processing...' : 'Sign In Securely'}
              </button>

              {role === 'customer' && (
                <div className="space-y-3 pt-2">
                  <div className="relative flex py-1 items-center">
                    <div className="flex-grow border-t border-slate-100"></div>
                    <span className="flex-shrink mx-4 text-[10px] text-slate-400 font-extrabold uppercase">or login through google</span>
                    <div className="flex-grow border-t border-slate-100"></div>
                  </div>

                  <button 
                    type="button"
                    onClick={handleGoogleLoginSimulate}
                    disabled={isSubmitting}
                    className={cn(
                      "w-full text-slate-700 border border-slate-200 py-3.5 rounded-2xl font-bold text-sm tracking-wide transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-sm",
                      isSubmitting ? 'bg-slate-100 cursor-not-allowed' : 'bg-white hover:bg-slate-50'
                    )}
                  >
                    <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.61a5.66 5.66 0 0 1-2.45 3.71v3.08h3.96c2.31-2.13 3.63-5.26 3.63-8.64Z"/>
                      <path fill="#34A853" d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-3.96-3.08c-1.12.75-2.55 1.19-4 1.19-3.08 0-5.69-2.08-6.62-4.88H1.36v3.19A11.99 11.99 0 0 0 12 24Z"/>
                      <path fill="#FBBC05" d="M5.38 14.32a7.16 7.16 0 0 1 0-4.64V6.49H1.36a11.99 11.99 0 0 0 0 11.02l4.02-3.19Z"/>
                      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43A11.93 11.93 0 0 0 12 0 11.99 11.99 0 0 0 1.36 6.49l4.02 3.19c.93-2.8 3.54-4.93 6.62-4.93Z"/>
                    </svg>
                    Continue with Google
                  </button>
                </div>
              )}

              <div className="text-center pt-2">
                <p className="text-slate-500 text-sm">
                  Don't have an account?{' '}
                  <button type="button" onClick={() => setAuthMode('signup')} className="text-primary font-bold hover:underline">
                    Sign Up
                  </button>
                </p>
              </div>
            </motion.form>
          ) : (
            step === 'signup' && (
              /* FIRST TIME ACCOUNT CREATION FORM */
              <motion.form
                key="signup"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                onSubmit={handleSignup}
                className="space-y-6"
              >
                <div className="text-center pb-2">
                  <span className="text-[10px] bg-primary/10 text-primary font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                    Secure Account Signup
                  </span>
                  <p className="text-xs text-slate-500 mt-2 font-medium">Create your account to access BuildTrust verified services</p>
                  {(authMessage || authError) && (
                    <div className="mt-4 space-y-2">
                      {authMessage && <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-2xl px-4 py-3">{authMessage}</div>}
                      {authError && <div className="text-sm text-rose-700 bg-rose-50 border border-rose-100 rounded-2xl px-4 py-3">{authError}</div>}
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <Input 
                    label="Full Registered Name" 
                    placeholder="Enter your name" 
                    icon={<User className="w-5 h-5 text-slate-400" />} 
                    value={name}
                    onChange={(e: any) => setName(e.target.value)}
                    required
                  />
                  
                  <Input 
                    label="Email Address for Verification" 
                    placeholder="name@gmail.com" 
                    icon={<Mail className="w-5 h-5 text-slate-400" />} 
                    type="email"
                    value={email}
                    onChange={(e: any) => setEmail(e.target.value)}
                    required
                  />

                  <Input 
                    label="Create Secret Password" 
                    placeholder="Create a password" 
                    icon={<Lock className="w-5 h-5 text-slate-400" />} 
                    type="password"
                    value={password}
                    onChange={(e: any) => setPassword(e.target.value)}
                    required
                  />

                  <Input 
                    label="Phone Contact (Optional)" 
                    placeholder="Enter 10 digit contact" 
                    icon={<Phone className="w-5 h-5 text-slate-400" />} 
                    type="tel"
                    value={phone}
                    onChange={(e: any) => setPhone(e.target.value)}
                  />
                </div>

                {role === 'customer' ? (
                  <div className="space-y-3 pt-2">
                    {/* "Verify the Mail" option and "Login through Google" option */}
                    <button 
                      type="submit"
                      disabled={isSubmitting}
                      className={cn(
                        "w-full py-4 rounded-2xl font-bold text-base shadow-lg shadow-primary/20 active:scale-95 transition-all flex items-center justify-center gap-2",
                        isSubmitting ? 'bg-slate-300 text-slate-600 cursor-not-allowed' : 'bg-primary text-white hover:bg-primary/95'
                      )}
                    >
                      {isSubmitting ? 'Registering...' : <><User className="w-5 h-5" /> Create Account</>}
                    </button>

                    <div className="relative flex py-1 items-center">
                      <div className="flex-grow border-t border-slate-100"></div>
                      <span className="flex-shrink mx-4 text-[10px] text-slate-400 font-extrabold uppercase tracking-widest animate-pulse">or authenticate instantly</span>
                      <div className="flex-grow border-t border-slate-100"></div>
                    </div>

                    <button 
                      type="button"
                      onClick={handleGoogleLoginSimulate}
                      disabled={isSubmitting}
                      className={cn(
                        "w-full text-slate-700 border border-slate-200 py-3.5 rounded-2xl font-bold text-sm tracking-wide transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-sm",
                        isSubmitting ? 'bg-slate-100 cursor-not-allowed' : 'bg-white hover:bg-slate-50'
                      )}
                    >
                      <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.61a5.66 5.66 0 0 1-2.45 3.71v3.08h3.96c2.31-2.13 3.63-5.26 3.63-8.64Z"/>
                        <path fill="#34A853" d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-3.96-3.08c-1.12.75-2.55 1.19-4 1.19-3.08 0-5.69-2.08-6.62-4.88H1.36v3.19A11.99 11.99 0 0 0 12 24Z"/>
                        <path fill="#FBBC05" d="M5.38 14.32a7.16 7.16 0 0 1 0-4.64V6.49H1.36a11.99 11.99 0 0 0 0 11.02l4.02-3.19Z"/>
                        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43A11.93 11.93 0 0 0 12 0 11.99 11.99 0 0 0 1.36 6.49l4.02 3.19c.93-2.8 3.54-4.93 6.62-4.93Z"/>
                      </svg>
                      Login through Google
                    </button>
                  </div>
                ) : (
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className={cn(
                      "w-full bg-primary text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-primary/20 hover:bg-primary/95 active:scale-95 transition-all",
                      isSubmitting ? 'bg-slate-300 text-slate-600 cursor-not-allowed' : 'bg-primary text-white hover:bg-primary/95'
                    )}
                  >
                    {isSubmitting ? 'Registering...' : 'Create Account'}
                  </button>
                )}
                
                <div className="text-center pt-4">
                  <p className="text-slate-500 text-sm">
                    Already have a registered account?{' '}
                    <button type="button" onClick={() => setAuthMode('login')} className="text-primary font-bold hover:underline">
                      Log In
                    </button>
                  </p>
                </div>
              </motion.form>
            )
          )}

          {/* WORKER FIRST-TIME KYC DOCUMENTS AND LIVE PORTRAIT capture */}
          {step === 'worker-details' && (
            <motion.div
              key="worker-details"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6 pb-8"
            >
              
              {/* SUBSTEP 1: UPLOAD KYC DOCUMENTS */}
              {kycStep === 'docs' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-base font-black text-slate-900">National KYC Identity Verification</h3>
                    <p className="text-xs text-slate-500 mt-1 leading-tight">Please upload valid government credentials. Approved status is required before site allocation.</p>
                  </div>

                  <div className="space-y-4">
                    {/* Choose between Aadhaar or PAN */}
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase block mb-2">Select Primary ID Type</label>
                      <div className="grid grid-cols-2 gap-4">
                        <button 
                          type="button" 
                          onClick={() => setDocType('Aadhaar')} 
                          className={cn(
                            "py-3.5 px-4 rounded-2xl font-bold text-sm border transition-all text-center",
                            docType === 'Aadhaar' ? "bg-primary/5 border-primary text-primary" : "bg-slate-50 border-slate-100 text-slate-500"
                          )}
                        >
                          Aadhaar Card ID
                        </button>
                        <button 
                          type="button" 
                          onClick={() => setDocType('PAN')} 
                          className={cn(
                            "py-3.5 px-4 rounded-2xl font-bold text-sm border transition-all text-center",
                            docType === 'PAN' ? "bg-primary/5 border-primary text-primary" : "bg-slate-50 border-slate-100 text-slate-500"
                          )}
                        >
                          PAN Card ID
                        </button>
                      </div>
                    </div>

                    {/* ID Document upload field */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700">{docType} Card Front & Back Image/PDF</label>
                      <div 
                        onClick={handleSimulateDocUpload}
                        className={cn(
                          "border-2 border-dashed rounded-3xl p-6 text-center cursor-pointer transition-all hover:bg-slate-50",
                          docFileUploaded ? "border-green-500 bg-green-50/20" : "border-slate-200 bg-slate-50"
                        )}
                      >
                        {docFileUploaded ? (
                          <div className="space-y-2 text-green-600">
                            <CheckCircle2 className="w-10 h-10 mx-auto" />
                            <p className="text-xs font-bold font-sans">{docType} Uploaded Securely! ({docFile?.name})</p>
                          </div>
                        ) : (
                          <div className="space-y-2 text-slate-400">
                            <Upload className="w-10 h-10 mx-auto text-slate-400" />
                            <p className="text-xs font-bold text-slate-900">Drag or click to choose {docType} file</p>
                            <p className="text-[10px]">Supported: JPG, PNG, PDF (Max 5MB)</p>
                          </div>
                        )}
                      </div>
                      <input
                        ref={docInputRef}
                        type="file"
                        accept="image/jpeg,image/png,application/pdf"
                        onChange={handleDocFileChange}
                        style={{ display: 'none' }}
                      />
                    </div>

                    {/* Driving License block */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700">Driving License Scan (Image/PDF)</label>
                      <div 
                        onClick={handleSimulateLicenseUpload}
                        className={cn(
                          "border-2 border-dashed rounded-3xl p-6 text-center cursor-pointer transition-all hover:bg-slate-50",
                          licenseUploaded ? "border-green-500 bg-green-50/20" : "border-slate-200 bg-slate-50"
                        )}
                      >
                        {licenseUploaded ? (
                          <div className="space-y-2 text-green-600">
                            <CheckCircle2 className="w-10 h-10 mx-auto" />
                            <p className="text-xs font-bold font-sans">Driving License uploaded! ({licenseFile?.name})</p>
                          </div>
                        ) : (
                          <div className="space-y-2 text-slate-400">
                            <FileText className="w-10 h-10 mx-auto text-slate-400" />
                            <p className="text-xs font-bold text-slate-900">Choose Driving License scanned file</p>
                            <p className="text-[10px] text-slate-400 leading-tight">Supported: JPG, PNG, PDF (Max 5MB)</p>
                          </div>
                        )}
                      </div>
                      <input
                        ref={licenseInputRef}
                        type="file"
                        accept="image/jpeg,image/png,application/pdf"
                        onChange={handleLicenseFileChange}
                        style={{ display: 'none' }}
                      />
                    </div>

                    {documentError && <p className="text-xs text-red-500 font-bold block">{documentError}</p>}
                  </div>

                  <button 
                    onClick={() => {
                      if (!docFileUploaded || !licenseUploaded) {
                        setDocumentError('Please upload both ID credentials and Driving License scanning to continue.');
                        return;
                      }
                      setKycStep('selfie');
                    }}
                    className="w-full bg-primary text-white py-4 rounded-xl font-bold shadow-lg active:scale-95 transition-all text-sm uppercase tracking-wide flex items-center justify-center gap-2"
                  >
                    Proceed to Portrait Selfie Camera <Camera className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* SUBSTEP 2: PORTRAIT SELFIE CAPTURE */}
              {kycStep === 'selfie' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-base font-black text-slate-900">Live Pic Selfie Authenticator</h3>
                    <p className="text-xs text-slate-500 mt-1 leading-tight">To match your Aadhaar identity registries, please align your face clearly in the camera lens below.</p>
                  </div>

                  {/* Camera sandbox preview */}
                  <div className="aspect-square bg-slate-950 rounded-3xl relative overflow-hidden flex flex-col items-center justify-center border-4 border-slate-900 shadow-xl max-w-sm mx-auto w-full">
                    
                    {/* Selfie frame guides */}
                    <div className="absolute inset-8 border-4 border-dashed border-white/25 rounded-full pointer-events-none z-20" />
                    
                    {selfieCaptured && selfieUrl ? (
                      <img src={selfieUrl} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full relative flex items-center justify-center">
                        {isCameraActive ? (
                          <video 
                            ref={videoRef} 
                            autoPlay 
                            playsInline 
                            className="w-full h-full object-cover transform -scale-x-100"
                          />
                        ) : (
                          <div className="text-center p-6 space-y-4 relative z-10 font-sans">
                            {isCapturing ? (
                              <div className="space-y-3">
                                <span className="w-12 h-12 rounded-full border-4 border-amber-400 border-t-transparent animate-spin inline-block" />
                                <p className="text-xs font-bold text-white font-mono tracking-widest uppercase">Capturing live selfie...</p>
                              </div>
                            ) : (
                              <>
                                <Camera className="w-12 h-12 text-slate-500 mx-auto animate-pulse" />
                                <p className="text-sm font-bold text-white">Align face inside the center frame</p>
                                {cameraError && <p className="text-[10px] text-red-400 px-4 mt-1 leading-tight">{cameraError}</p>}
                                <p className="text-[10px] text-slate-400 max-w-[200px] mx-auto leading-relaxed">Ensure bright surrounding light. Cap and sunglasses should be removed.</p>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {selfieCaptured && (
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-green-600 text-white font-black text-[10px] px-3 py-1 rounded-full uppercase tracking-widest shadow-lg flex items-center gap-1 z-30">
                        <ShieldCheck className="w-3.5 h-3.5" /> Face Registered 100% Match
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {selfieCaptured ? (
                      <button 
                        onClick={() => {
                          setSelfieCaptured(false);
                          setSelfieUrl('');
                          startCamera();
                        }}
                        className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-black py-4 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2"
                      >
                        Retry snap <Check className="w-4 h-4" />
                      </button>
                    ) : isCameraActive ? (
                      <button 
                        onClick={captureSelfie}
                        className="flex-1 bg-primary hover:bg-primary/90 text-white font-black py-4 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2"
                      >
                        Capture Selfie <Camera className="w-4 h-4" />
                      </button>
                    ) : (
                      <button 
                        onClick={captureMockSelfie}
                        className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black py-4 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2"
                      >
                        Simulate Capture <Camera className="w-4 h-4" />
                      </button>
                    )}
                    
                    <button 
                      onClick={() => {
                        if (!selfieCaptured) {
                          alert('Please capture live selfie authentication details first!');
                          return;
                        }
                        setKycStep('skills');
                      }}
                      disabled={!selfieCaptured}
                      className={cn(
                        "flex-1 py-4 rounded-xl text-xs uppercase tracking-wider font-extrabold text-white flex items-center justify-center gap-2",
                        selfieCaptured ? "bg-emerald-600 hover:bg-emerald-700" : "bg-slate-200 cursor-not-allowed text-slate-400"
                      )}
                    >
                      skills set <CheckCircle2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* SUBSTEP 3: WORKER BASE RATES & SKILLS SETTING */}
              {kycStep === 'skills' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-bse font-black text-slate-900">Primary Skill / Pricing Rates Setup</h3>
                    <p className="text-xs text-slate-500 leading-tight">These entries serve as your permanent search catalogue parameters for direct booking requests.</p>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 ml-1 block">My Skilled Categories (Worker can choose multiple categories)</label>
                      <div className="grid grid-cols-2 gap-2">
                        {['Mestri / Masons', 'Painters', 'Electricians', 'Plumbers', 'Carpenters'].map(opt => {
                          const isSel = selectedWorkerCategories.includes(opt);
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                if (isSel) {
                                  if (selectedWorkerCategories.length > 1) {
                                    setSelectedWorkerCategories(prev => prev.filter(c => c !== opt));
                                  } else {
                                    alert("Please keep at least one category selected.");
                                  }
                                } else {
                                  setSelectedWorkerCategories(prev => [...prev, opt]);
                                }
                              }}
                              className={cn(
                                "py-3 px-4 border rounded-2xl text-xs font-semibold text-center transition-all",
                                isSel 
                                  ? "bg-primary border-primary text-white shadow-md shadow-primary/10 font-bold" 
                                  : "bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100"
                              )}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <Input 
                      label="Experience (Years)" 
                      placeholder="e.g. 5" 
                      type="number" 
                      value={experience} 
                      onChange={(e: any) => setExperience(e.target.value)} 
                    />
                    <Input 
                      label="Daily Rate Guarantee (₹)" 
                      placeholder="e.g. 800" 
                      type="number" 
                      value={dailyRate} 
                      onChange={(e: any) => setDailyRate(e.target.value)} 
                    />
                    <Input 
                      label="Site coverage City area" 
                      placeholder="e.g. Noida Sector 62 / NCR" 
                      value={cityArea} 
                      onChange={(e: any) => setCityArea(e.target.value)} 
                    />
                  </div>

                  <button 
                    onClick={() => {
                      // 1. Mark kycCompleted: true in bt_registered_users
                      try {
                        const saved = localStorage.getItem('bt_registered_users');
                        const users = saved ? JSON.parse(saved) : [];
                        const userIdx = users.findIndex((u: any) => u.email.trim().toLowerCase() === email.trim().toLowerCase());
                        if (userIdx !== -1) {
                          users[userIdx].kycCompleted = true;
                          localStorage.setItem('bt_registered_users', JSON.stringify(users));
                        }
                      } catch (e) {
                        console.error('Error marking KYC completed', e);
                      }

                      // 2. Save worker details to bt_admin_workers so admin can see/management them
                      try {
                        const savedWorkers = localStorage.getItem('bt_admin_workers');
                        let workersList = [];
                        if (savedWorkers) {
                          workersList = JSON.parse(savedWorkers);
                        } else {
                          workersList = [...MOCK_WORKERS];
                        }

                        const workerId = 'w_new_' + Date.now().toString().slice(-4);
                        const newWorker = {
                          id: workerId,
                          name: name || email.split('@')[0],
                          email: email,
                          role: selectedWorkerCategories[0] || 'Helper',
                          rating: 4.8,
                          reviewsCount: 1,
                          location: cityArea || 'Noida, UP',
                          experience: parseInt(experience) || 8,
                          pricePerDay: parseInt(dailyRate) || 750,
                          skills: selectedWorkerCategories,
                          photo: selfieUrl || 'https://images.unsplash.com/photo-1540560485458-3470b4752ef1?w=400&h=400&fit=crop',
                          gallery: [],
                          availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
                          kycStatus: 'Pending',
                          kycDocs: {
                            docType: docType,
                            docFileName: docFileBase64 || docFile?.name || 'identity_document',
                            licenseFileName: licenseFileBase64 || licenseFile?.name || 'driving_license',
                            livePic: selfieUrl || 'selfie_scanned.jpg'
                          },
                          status: 'Active',
                          commission: 10
                        };

                        workersList.push(newWorker);
                        localStorage.setItem('bt_admin_workers', JSON.stringify(workersList));

                        // Store current user ID so the worker profile edits modify their own worker profile!
                        localStorage.setItem('bt_current_worker_id', workerId);
                      } catch (e) {
                        console.error('Error saving worker to catalog', e);
                      }

                      processReferralVerification(email);
                      onComplete();
                    }}
                    className="w-full bg-accent text-white py-4 rounded-2xl font-black text-lg shadow-lg shadow-accent/20 active:scale-95 transition-all text-center uppercase tracking-widest"
                  >
                    Finish & Boot Dashboard
                  </button>
                </div>
              )}

            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Input({ label, icon, ...props }: any) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-bold text-slate-700 ml-1">{label}</label>
      <div className="relative">
        {icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </div>
        )}
        <input 
          {...props}
          className={cn(
            "w-full bg-slate-50 border border-slate-100 rounded-2xl py-3.5 outline-none focus:border-primary focus:bg-white transition-all text-sm font-semibold",
            icon ? "pl-12 pr-4" : "px-4"
          )}
        />
      </div>
    </div>
  );
}

function Select({ label, options }: { label: string, options: string[] }) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-bold text-slate-700 ml-1">{label}</label>
      <select className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3.5 px-4 outline-none focus:border-primary focus:bg-white transition-all appearance-none font-semibold text-sm">
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  );
}
