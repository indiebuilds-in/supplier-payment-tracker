import React, { useState } from 'react';
import { auth, googleProvider } from '../firebase';
import { signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [loginMethod, setLoginMethod] = useState('email'); // 'email' or 'phone'
  const [error, setError] = useState('');

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegistering) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePhoneSignIn = (e) => {
    e.preventDefault();
    // Real phone auth requires RecaptchaVerifier setup.
    setError('Phone authentication requires Recaptcha configuration in Firebase console.');
  };

  return (
    <div className="login-container">
      <div className="login-card glass-panel animate-fade-in">
        <h1 className="login-title">Supplier Tracker</h1>
        <p className="login-subtitle">Sign in to manage your payments</p>
        
        {error && <div className="login-error">{error}</div>}

        <div className="login-tabs">
          <button className={`tab-btn ${loginMethod === 'email' ? 'active' : ''}`} onClick={() => setLoginMethod('email')}>Email</button>
          <button className={`tab-btn ${loginMethod === 'phone' ? 'active' : ''}`} onClick={() => setLoginMethod('phone')}>Phone</button>
        </div>

        {loginMethod === 'email' ? (
          <form onSubmit={handleEmailAuth} className="login-form">
            <input 
              type="email" 
              placeholder="Email Address" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              className="login-input"
            />
            <input 
              type="password" 
              placeholder="Password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              className="login-input"
            />
            <button type="submit" className="login-btn primary">
              {isRegistering ? 'Create Account' : 'Sign In with Email'}
            </button>
          </form>
        ) : (
          <form onSubmit={handlePhoneSignIn} className="login-form">
            <input 
              type="tel" 
              placeholder="Phone Number (e.g. +1...)" 
              value={phone} 
              onChange={(e) => setPhone(e.target.value)} 
              required 
              className="login-input"
            />
            <button type="submit" className="login-btn primary">
              Send OTP
            </button>
          </form>
        )}

        <div className="login-divider"><span>OR</span></div>

        <button onClick={handleGoogleSignIn} className="login-btn google-btn">
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style={{width: '20px', marginRight: '10px'}} />
          Sign in with Google
        </button>

        {loginMethod === 'email' && (
          <p className="login-toggle" onClick={() => setIsRegistering(!isRegistering)}>
            {isRegistering ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </p>
        )}
      </div>
    </div>
  );
};

export default Login;
