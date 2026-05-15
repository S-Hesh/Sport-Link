// src/Components/Login.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { setToken, getToken, isTokenExpired } from '../utils/token';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Skip login page if already authenticated
  useEffect(() => {
    const token = getToken();
    if (token && !isTokenExpired(token)) navigate('/home');
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (email.trim() === '' || password.trim() === '') {
      setError('Please fill out all fields.');
      return;
    }

    try {
      setLoading(true);

      const res = await axios.post('/api/users/login', {
        email: email.trim().toLowerCase(),
        password: password,
      });

      // Save JWT and user profile
      setToken(res.data.data.token);
      localStorage.setItem('current_user', JSON.stringify(res.data.data.user));
      navigate('/home');
    } catch (err) {
      console.error(err);
      setError(
        err?.response?.data?.message || 'Login failed. Please check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white bg-opacity-90 rounded-xl shadow-lg p-8 backdrop-blur-md">
      <h2 className="text-3xl font-bold text-red-700 text-center mb-6">Login</h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            id="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none transition"
            placeholder="Enter your email"
            required
          />
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <input
            type="password"
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none transition"
            placeholder="Enter your password"
            required
          />
        </div>

        {/* Submit */}
        <div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-70 text-white py-3 rounded-lg font-semibold transition duration-200 shadow-md"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </div>

        {error && <p className="text-sm text-red-600 text-center mt-2">{error}</p>}
      </form>
    </div>
  );
};

export default Login;
