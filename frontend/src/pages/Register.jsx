
import { useState } from 'react';
import api from '../api';
import { Link, useNavigate } from 'react-router-dom';

function Register() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: ''
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value
    }));
  };

  const formatErrors = (data) => {
    if (typeof data === 'string') {
      return data;
    }

    if (Array.isArray(data)) {
      return data.map(formatErrors).join(', ');
    }

    if (data && typeof data === 'object') {
      return Object.entries(data)
        .map(([field, value]) => {
          return `${field}: ${formatErrors(value)}`;
        })
        .join(' | ');
    }

    return String(data);
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    setMessage('');
    setError('');
    setLoading(true);

    try {
      await api.post('/api/users/register/', formData);

      setMessage(
        'Account created successfully! Redirecting to login...'
      );

      setFormData({
        username: '',
        email: '',
        password: ''
      });

      setTimeout(() => {
        navigate('/login');
      }, 1500);

    } catch (err) {
      console.error('Registration error:', err.response?.data || err);

      if (err.response?.data) {
        setError(formatErrors(err.response.data));
      } else {
        setError(
          'Unable to connect to the server. Please try again.'
        );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card shadow p-4">

            <h2 className="text-center mb-4">
              Student Registration
            </h2>

            <form onSubmit={handleRegister}>

              <div className="mb-3">
                <label className="form-label">
                  Username
                </label>

                <input
                  type="text"
                  name="username"
                  className="form-control"
                  placeholder="Enter your username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  className="form-control"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">
                  Password
                </label>

                <input
                  type="password"
                  name="password"
                  className="form-control"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={8}
                  required
                />
              </div>

              {message && (
                <p className="text-success">
                  {message}
                </p>
              )}

              {error && (
                <p className="text-danger">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={loading}
              >
                {loading
                  ? 'Creating Account...'
                  : 'Create Account'}
              </button>

            </form>

            <p className="text-center mt-3">
              Already registered?{' '}
              <Link to="/login">
                Login
              </Link>
            </p>

          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
