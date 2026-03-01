import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/axios';

const ResetPassword = () => {
    const { token } = useParams();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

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
            await API.post(`/auth/reset-password/${token}`, { password });
            setSuccess(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Reset failed');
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
                    <h1>{success ? 'Password Reset!' : 'Reset password'}</h1>
                    <p>
                        {success
                            ? 'Your password has been updated successfully.'
                            : 'Choose a new password for your account'}
                    </p>
                </div>

                {success ? (
                    <div className="success-message">
                        <div className="status-icon success-icon">✓</div>
                        <Link to="/login" className="btn btn-primary btn-full" style={{ marginTop: '24px' }}>
                            Sign In with New Password
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="auth-form">
                        {error && <div className="form-error">{error}</div>}
                        <div className="form-group">
                            <label htmlFor="reset-password">New Password</label>
                            <input
                                type="password"
                                id="reset-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="reset-confirm-password">Confirm Password</label>
                            <input
                                type="password"
                                id="reset-confirm-password"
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
                            id="reset-submit-btn"
                        >
                            {loading ? 'Resetting...' : 'Reset Password'}
                        </button>
                    </form>
                )}

                {!success && (
                    <p className="auth-footer">
                        <Link to="/login">Back to login</Link>
                    </p>
                )}
            </div>
        </div>
    );
};

export default ResetPassword;
