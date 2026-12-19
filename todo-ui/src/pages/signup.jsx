import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import apiClient, { getError } from '../api/apiClient';
import { AuthContext } from '../context/authContext';

export default function Signup() {

    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: ''
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError('');
        setLoading(true);

        try {

            await apiClient.post(
                '/auth/signup',
                formData
            );

            try {

                const response = await apiClient.post(
                    '/auth/login',
                    {
                        identifier: formData.email,
                        password: formData.password
                    }
                );

                login(response.data.token);

            } catch {

                // Account created but automatic login failed
                navigate('/login', {
                    replace: true
                });

            }

        } catch (err) {

            setError(getError(err, 'Signup failed'));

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

                <h1>Create Account</h1>

                <p>Start organizing your daily tasks.</p>

                {error && (
                    <div className="error-bar" role="alert">
                        {error}
                    </div>
                )}

                <label htmlFor="username">
                    Username
                </label>

                <input
                    id="username"
                    name="username"
                    autoComplete="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                />

                <label htmlFor="email">
                    Email
                </label>

                <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                />

                <label htmlFor="password">
                    Password
                </label>

                <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={handleChange}
                    minLength={8}
                    required
                />

                <button
                    type="submit"
                    className="primary"
                    disabled={loading}
                >
                    {loading ? 'Creating account...' : 'Sign up'}
                </button>

                <p>
                    Already have an account?{' '}
                    <Link to="/login">Login</Link>
                </p>

            </form>

        </main>
    );
}