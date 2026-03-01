import { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await API.post('/auth/forgot-password', { email });
            setSent(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-header">
                    <div className="auth-logo">
                        <span className="auth-logo-icon">✦</span>
                    </div>
                    <h1>{sent ? 'Check your email' : 'Forgot password?'}</h1>
                    <p>
                        {sent
                            ? 'If that email is registered, we sent a password reset link.'
                            : 'Enter your email and we\'ll send you a reset link'}
                    </p>
                </div>

                {sent ? (
                    <div className="success-message">
                        <div className="status-icon success-icon">✉</div>
                        <p>Check your inbox (and spam folder). The link expires in <strong>1 hour</strong>.</p>
                        <Link to="/login" className="btn btn-primary btn-full" style={{ marginTop: '24px' }}>
                            Back to Login
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="auth-form">
                        {error && <div className="form-error">{error}</div>}
                        <div className="form-group">
                            <label htmlFor="forgot-email">Email</label>
                            <input
                                type="email"
                                id="forgot-email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className="btn btn-primary btn-full"
                            disabled={loading}
                            id="forgot-submit-btn"
                        >
                            {loading ? 'Sending...' : 'Send Reset Link'}
                        </button>
                    </form>
                )}

                {!sent && (
                    <p className="auth-footer">
                        Remember your password? <Link to="/login">Sign in</Link>
                    </p>
                )}
            </div>
        </div>
    );
};

export default ForgotPassword;
