import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // OTP state
    const [step, setStep] = useState('register'); // 'register' | 'otp' | 'success'
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [otpLoading, setOtpLoading] = useState(false);
    const [otpError, setOtpError] = useState('');
    const [resendCooldown, setResendCooldown] = useState(0);
    const inputRefs = useRef([]);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        try {
            await API.post('/auth/register', { name, email, password });
            setStep('otp');
            startCooldown();
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    const startCooldown = () => {
        setResendCooldown(30);
        const timer = setInterval(() => {
            setResendCooldown((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const handleOtpChange = (index, value) => {
        // Only allow digits
        if (value && !/^\d$/.test(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);
        setOtpError('');

        // Auto-focus next input
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleOtpKeyDown = (index, e) => {
        // On backspace, clear current and focus previous
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleOtpPaste = (e) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
        if (pasted.length === 6) {
            const newOtp = pasted.split('');
            setOtp(newOtp);
            inputRefs.current[5]?.focus();
        }
    };

    const handleVerifyOtp = async () => {
        const otpString = otp.join('');
        if (otpString.length !== 6) {
            setOtpError('Please enter the complete 6-digit code');
            return;
        }

        setOtpLoading(true);
        setOtpError('');
        try {
            await API.post('/auth/verify-otp', { email, otp: otpString });
            setStep('success');
        } catch (err) {
            setOtpError(err.response?.data?.message || 'Verification failed');
            setOtp(['', '', '', '', '', '']);
            inputRefs.current[0]?.focus();
        } finally {
            setOtpLoading(false);
        }
    };

    const handleResendOtp = async () => {
        if (resendCooldown > 0) return;
        try {
            await API.post('/auth/resend-otp', { email });
            startCooldown();
            setOtpError('');
            setOtp(['', '', '', '', '', '']);
            inputRefs.current[0]?.focus();
        } catch (err) {
            setOtpError(err.response?.data?.message || 'Failed to resend OTP');
        }
    };

    // ── Step: OTP Input ──
    if (step === 'otp') {
        return (
            <div className="auth-page">
                <div className="auth-container status-container">
                    <div className="auth-header">
                        <div className="auth-logo">
                            <span className="auth-logo-icon">✦</span>
                        </div>
                        <h1>Enter verification code</h1>
                        <p>
                            We sent a 6-digit code to <strong>{email}</strong>
                        </p>
                    </div>
                    {otpError && <div className="form-error">{otpError}</div>}
                    <div className="otp-container" onPaste={handleOtpPaste}>
                        {otp.map((digit, idx) => (
                            <input
                                key={idx}
                                ref={(el) => (inputRefs.current[idx] = el)}
                                type="text"
                                inputMode="numeric"
                                maxLength={1}
                                value={digit}
                                onChange={(e) => handleOtpChange(idx, e.target.value)}
                                onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                                className="otp-input"
                                autoFocus={idx === 0}
                                id={`otp-input-${idx}`}
                            />
                        ))}
                    </div>
                    <button
                        className="btn btn-primary btn-full"
                        onClick={handleVerifyOtp}
                        disabled={otpLoading || otp.join('').length !== 6}
                        id="verify-otp-btn"
                    >
                        {otpLoading ? 'Verifying...' : 'Verify Email'}
                    </button>
                    <p className="otp-resend">
                        Didn't receive the code?{' '}
                        {resendCooldown > 0 ? (
                            <span className="resend-timer">Resend in {resendCooldown}s</span>
                        ) : (
                            <button type="button" className="resend-link" onClick={handleResendOtp}>
                                Resend OTP
                            </button>
                        )}
                    </p>
                </div>
            </div>
        );
    }

    // ── Step: Success ──
    if (step === 'success') {
        return (
            <div className="auth-page">
                <div className="auth-container status-container">
                    <div className="auth-header">
                        <div className="auth-logo">
                            <span className="auth-logo-icon">✦</span>
                        </div>
                        <div className="status-icon success-icon">✓</div>
                        <h1>Email Verified!</h1>
                        <p>Your account is ready. Sign in to start using TaskFlow.</p>
                    </div>
                    <button
                        className="btn btn-primary btn-full"
                        onClick={() => navigate('/login')}
                        style={{ marginTop: '16px' }}
                    >
                        Sign In
                    </button>
                </div>
            </div>
        );
    }

    // ── Step: Register form ──
    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-header">
                    <div className="auth-logo">
                        <span className="auth-logo-icon">✦</span>
                    </div>
                    <h1>Create account</h1>
                    <p>Get started with TaskFlow today</p>
                </div>
                <form onSubmit={handleSubmit} className="auth-form">
                    {error && <div className="form-error">{error}</div>}
                    <div className="form-group">
                        <label htmlFor="register-name">Name</label>
                        <input
                            type="text"
                            id="register-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="John Doe"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="register-email">Email</label>
                        <input
                            type="email"
                            id="register-email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="register-password">Password</label>
                        <input
                            type="password"
                            id="register-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="register-confirm-password">Confirm Password</label>
                        <input
                            type="password"
                            id="register-confirm-password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="btn btn-primary btn-full"
                        disabled={loading}
                        id="register-submit-btn"
                    >
                        {loading ? 'Creating account...' : 'Create Account'}
                    </button>
                </form>
                <p className="auth-footer">
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
