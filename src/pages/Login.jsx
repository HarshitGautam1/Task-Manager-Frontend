import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [needsVerification, setNeedsVerification] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [resendMessage, setResendMessage] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setNeedsVerification(false);
        setResendMessage('');
        setLoading(true);
        try {
            await login(email, password);
            navigate('/');
        } catch (err) {
            const data = err.response?.data;
            if (data?.needsVerification) {
                setNeedsVerification(true);
            }
            setError(data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    const handleResendVerification = async () => {
        setResendLoading(true);
        setResendMessage('');
        try {
            const API = (await import('../api/axios')).default;
            const { data } = await API.post('/auth/resend-otp', { email });
            setResendMessage(data.message);
        } catch (err) {
            setResendMessage(err.response?.data?.message || 'Failed to resend');
        } finally {
            setResendLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-header">
                    <div className="auth-logo">
                        <span className="auth-logo-icon">✦</span>
                    </div>
                    <h1>Welcome back</h1>
                    <p>Sign in to your TaskFlow account</p>
                </div>
                <form onSubmit={handleSubmit} className="auth-form">
                    {error && (
                        <div className="form-error">
                            {error}
                            {needsVerification && (
                                <button
                                    type="button"
                                    className="resend-link"
                                    onClick={handleResendVerification}
                                    disabled={resendLoading}
                                >
                                    {resendLoading ? 'Sending...' : 'Resend OTP'}
                                </button>
                            )}
                        </div>
                    )}
                    {resendMessage && <div className="form-success">{resendMessage}</div>}
                    <div className="form-group">
                        <label htmlFor="login-email">Email</label>
                        <input
                            type="email"
                            id="login-email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="login-password">Password</label>
                        <input
                            type="password"
                            id="login-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                        <Link to="/forgot-password" className="forgot-link">
                            Forgot password?
                        </Link>
                    </div>
                    <button
                        type="submit"
                        className="btn btn-primary btn-full"
                        disabled={loading}
                        id="login-submit-btn"
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>
                <p className="auth-footer">
                    Don't have an account? <Link to="/register">Create one</Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
