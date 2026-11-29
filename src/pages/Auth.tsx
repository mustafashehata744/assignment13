import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, errorMessage, decodeUser } from '../api';
import { useStore } from '../store';
import type { SignupInput } from '../types';

function AuthSide() {
  return (
    <div className="auth-side">
      <div className="auth-illustration">
        <i className="fa-solid fa-basket-shopping"></i>
      </div>
      <h2>FreshCart - Your One-Stop Shop for Fresh Products</h2>
      <p>Join thousands of happy customers who trust FreshCart for their daily grocery needs</p>
      <div className="auth-side-points">
        <span><i className="fa-solid fa-truck-fast"></i> Free Delivery</span>
        <span><i className="fa-solid fa-shield-halved"></i> Secure Payment</span>
        <span><i className="fa-solid fa-headset"></i> 24/7 Support</span>
      </div>
    </div>
  );
}

function SocialButtons() {
  const { toast } = useStore();
  return (
    <>
      <div className="social-btns">
        <button type="button" onClick={() => toast('Google sign-in is not available in this demo, use your email instead', 'error')}>
          <i className="fa-brands fa-google"></i> Continue with Google
        </button>
        <button type="button" onClick={() => toast('Facebook sign-in is not available in this demo, use your email instead', 'error')}>
          <i className="fa-brands fa-facebook-f"></i> Continue with Facebook
        </button>
      </div>
      <div className="auth-divider"><span>OR CONTINUE WITH EMAIL</span></div>
    </>
  );
}

export function Login() {
  const { login, toast } = useStore();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [keep, setKeep] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@')) { setError('Please enter a valid email address'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setBusy(true);
    try {
      const res = await api.signin({ email, password });
      login(res.token, { ...decodeUser(res.token), ...res.user });
      toast(`Welcome back, ${res.user.name}!`);
      nav('/');
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  };

  return (
    <div className="container auth-layout">
      <AuthSide />
      <div className="auth-card">
        <h1 className="auth-logo">Fresh<span>Cart</span></h1>
        <h2>Welcome Back!</h2>
        <p className="muted">Sign in to continue your fresh shopping experience</p>
        <SocialButtons />
        <form onSubmit={submit} className="auth-form">
          <label>Email Address
            <div className="input-icon">
              <i className="fa-regular fa-envelope"></i>
              <input type="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </label>
          <label>
            <span className="label-row">Password <Link to="/forget-password" className="green">Forgot Password?</Link></span>
            <div className="input-icon">
              <i className="fa-solid fa-lock"></i>
              <input type={show ? 'text' : 'password'} placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" className="eye" onClick={() => setShow(!show)} aria-label="Toggle password">
                <i className={`fa-regular ${show ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
          </label>
          <label className="check">
            <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} /> Keep me signed in
          </label>
          {error && <p className="form-error"><i className="fa-solid fa-circle-exclamation"></i> {error}</p>}
          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? <><i className="fa-solid fa-spinner fa-spin"></i> Signing in...</> : 'Sign In'}
          </button>
        </form>
        <p className="auth-switch">New to FreshCart? <Link to="/signup" className="green">Create an account</Link></p>
        <div className="auth-badges">
          <span><i className="fa-solid fa-lock"></i> SSL Secured</span>
          <span><i className="fa-solid fa-users"></i> 50K+ Users</span>
          <span><i className="fa-solid fa-star"></i> 4.9 Rating</span>
        </div>
      </div>
    </div>
  );
}

export function Signup() {
  const { login, toast } = useStore();
  const nav = useNavigate();
  const [form, setForm] = useState<SignupInput>({ name: '', email: '', password: '', rePassword: '', phone: '' });
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k: keyof SignupInput) => (e: ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  const strength = (() => {
    const p = form.password;
    if (!p) return null;
    let score = 0;
    if (p.length >= 8) score++;
    if (/\d/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score <= 1 ? 'Weak' : score === 2 ? 'Medium' : 'Strong';
  })();

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    if (form.name.trim().length < 3) { setError('Please enter your full name'); return; }
    if (!form.email.includes('@')) { setError('Please enter a valid email address'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    if (form.password !== form.rePassword) { setError('Passwords do not match'); return; }
    if (!/^01[0-9]{9}$/.test(form.phone)) { setError('Enter a valid Egyptian phone number, like 01012345678'); return; }
    if (!agree) { setError('Please agree to the Terms of Service and Privacy Policy'); return; }
    setBusy(true);
    try {
      const res = await api.signup(form);
      login(res.token, { ...decodeUser(res.token), ...res.user });
      toast(`Welcome to FreshCart, ${res.user.name}!`);
      nav('/');
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  };

  return (
    <div className="container auth-layout">
      <div className="auth-side">
        <h2>Welcome to <span className="green">FreshCart</span></h2>
        <p>Join thousands of happy customers who enjoy fresh groceries delivered right to their doorstep.</p>
        <div className="auth-side-list">
          <div><span className="feature-icon fc-green"><i className="fa-solid fa-star"></i></span><div><strong>Premium Quality</strong><p>Premium quality products sourced from trusted suppliers.</p></div></div>
          <div><span className="feature-icon fc-green"><i className="fa-solid fa-truck-fast"></i></span><div><strong>Fast Delivery</strong><p>Same-day delivery available in most areas</p></div></div>
          <div><span className="feature-icon fc-green"><i className="fa-solid fa-shield-halved"></i></span><div><strong>Secure Shopping</strong><p>Your data and payments are completely secure</p></div></div>
        </div>
        <div className="auth-quote">
          <div className="auth-quote-head">
            <span className="auth-avatar"><i className="fa-solid fa-user"></i></span>
            <div><strong>Sarah Johnson</strong><div className="stars"><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i></div></div>
          </div>
          <p>"FreshCart has transformed my shopping experience. The quality of the products is outstanding, and the delivery is always on time. Highly recommend!"</p>
        </div>
      </div>
      <div className="auth-card">
        <h2>Create Your Account</h2>
        <p className="muted">Start your fresh journey with us today</p>
        <SocialButtons />
        <form onSubmit={submit} className="auth-form">
          <label>Name*<input placeholder="Ali" value={form.name} onChange={set('name')} /></label>
          <label>Email*<input type="email" placeholder="ali@example.com" value={form.email} onChange={set('email')} /></label>
          <label>Password*
            <input type="password" placeholder="create a strong password" value={form.password} onChange={set('password')} />
            {strength && <span className={`pw-strength pw-${strength.toLowerCase()}`}>{strength}</span>}
            <small className="muted">Must be at least 8 characters with numbers and symbols</small>
          </label>
          <label>Confirm Password*<input type="password" placeholder="confirm your password" value={form.rePassword} onChange={set('rePassword')} /></label>
          <label>Phone Number*<input placeholder="01012345678" value={form.phone} onChange={set('phone')} /></label>
          <label className="check">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>I agree to the <Link to="/terms" className="green">Terms of Service</Link> and <Link to="/privacy" className="green">Privacy Policy</Link> *</span>
          </label>
          {error && <p className="form-error"><i className="fa-solid fa-circle-exclamation"></i> {error}</p>}
          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? <><i className="fa-solid fa-spinner fa-spin"></i> Creating account...</> : 'Create My Account'}
          </button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login" className="green">Sign In</Link></p>
      </div>
    </div>
  );
}

export function ForgotPassword() {
  const { login, toast } = useStore();
  const nav = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = (fn: () => Promise<void>) => async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try { await fn(); } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  };

  return (
    <div className="container auth-layout auth-single">
      <div className="auth-card">
        <h1 className="auth-logo">Fresh<span>Cart</span></h1>
        <h2>{step === 1 ? 'Forgot your password?' : step === 2 ? 'Check your inbox' : 'Set a new password'}</h2>
        <p className="muted">
          {step === 1 && "Enter your email and we'll send you a verification code."}
          {step === 2 && `We sent a 6-digit code to ${email}. Enter it below.`}
          {step === 3 && 'Choose a strong new password for your account.'}
        </p>
        {step === 1 && (
          <form className="auth-form" onSubmit={run(async () => { await api.forgotPassword(email); setStep(2); })}>
            <label>Email Address
              <div className="input-icon"><i className="fa-regular fa-envelope"></i>
                <input type="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </label>
            {error && <p className="form-error"><i className="fa-solid fa-circle-exclamation"></i> {error}</p>}
            <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Sending...' : 'Send Reset Code'}</button>
          </form>
        )}
        {step === 2 && (
          <form className="auth-form" onSubmit={run(async () => { await api.verifyResetCode(code.trim()); setStep(3); })}>
            <label>Verification Code
              <input placeholder="6-digit code" value={code} onChange={(e) => setCode(e.target.value)} />
            </label>
            {error && <p className="form-error"><i className="fa-solid fa-circle-exclamation"></i> {error}</p>}
            <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Verifying...' : 'Verify Code'}</button>
            <button type="button" className="linklike muted" onClick={() => setStep(1)}>Use a different email</button>
          </form>
        )}
        {step === 3 && (
          <form className="auth-form" onSubmit={run(async () => {
            const res = await api.resetPassword(email, password);
            if (res.token) { const u = decodeUser(res.token) || {}; login(res.token, { ...u, email }); }
            toast('Password updated, you are signed in');
            nav('/');
          })}>
            <label>New Password
              <input type="password" placeholder="Enter a new password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            {error && <p className="form-error"><i className="fa-solid fa-circle-exclamation"></i> {error}</p>}
            <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Updating...' : 'Reset Password'}</button>
          </form>
        )}
        <p className="auth-switch">Remembered it? <Link to="/login" className="green">Back to Sign In</Link></p>
      </div>
    </div>
  );
}
