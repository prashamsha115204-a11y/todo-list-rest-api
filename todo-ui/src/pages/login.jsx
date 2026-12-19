import { useState, useContext } from 'react';
import { Link } from 'react-router-dom';

import apiClient, { getError } from '../api/apiClient';
import { AuthContext } from '../context/authContext';

export default function Login() {

    const { login, sessionMessage } = useContext(AuthContext);

    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError('');
        setLoading(true);

        try {

            const response = await apiClient.post(
                '/auth/login',
                {
                    identifier,
                    password
                }
            );

            login(response.data.token);

        } catch (err) {

            setError(getError(err, 'Login failed'));

        } finally {

            setLoading(false);

        }
    };

    return (
        <main className="auth-page">

            <form
                className="auth-card"
                onSubmit={handleSubmit}
            >

                <h1>Welcome Back</h1>

                <p>Login to manage your daily tasks.</p>

                {(error || sessionMessage) && (
                    <div className="error-bar" role="alert">
                        {error || sessionMessage}
                    </div>
                )}

                <label htmlFor="identifier">
                    Email or Username
                </label>

                <input
                    id="identifier"
                    type="text"
                    autoComplete="username"
                    value={identifier}
                    onChange={e => setIdentifier(e.target.value)}
                    required
                />

                <label htmlFor="password">
                    Password
                </label>

                <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                />

                <button
                    type="submit"
                    className="primary"
                    disabled={loading}
                >
                    {loading ? 'Logging in...' : 'Login'}
                </button>

                <p>
                    Don't have an account?{' '}
                    <Link to="/signup">Sign up</Link>
                </p>

            </form>

        </main>
    );
}