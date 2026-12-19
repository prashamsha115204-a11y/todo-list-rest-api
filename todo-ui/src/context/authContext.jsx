import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback
} from 'react';

import { useNavigate } from 'react-router-dom';
import { setAccessToken } from '../api/apiClient';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    const [token, setToken] = useState(null);
    const [sessionMessage, setSessionMessage] = useState('');

    const navigate = useNavigate();

    const login = (newToken) => {
        setAccessToken(newToken);
        setToken(newToken);
        setSessionMessage('');
        navigate('/dashboard', { replace: true });
    };

    const logout = useCallback(() => {
        setAccessToken(null);
        setToken(null);
        navigate('/login', { replace: true });
    }, [navigate]);

    useEffect(() => {

        // Remove previously stored JWT
        localStorage.removeItem('token');

        const handleExpiredSession = () => {
            setSessionMessage(
                'Your session has expired. Please log in again.'
            );
            logout();
        };

        window.addEventListener(
            'session-expired',
            handleExpiredSession
        );

        return () => {
            window.removeEventListener(
                'session-expired',
                handleExpiredSession
            );
        };

    }, [logout]);

    useEffect(() => {
        if (!token) return;

        const timer = setTimeout(() => {
            window.dispatchEvent(
                new Event('session-expired')
            );
        }, 60 * 60 * 1000);

        return () => clearTimeout(timer);

    }, [token]);

    return (
        <AuthContext.Provider
            value={{ token, login, logout, sessionMessage }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
