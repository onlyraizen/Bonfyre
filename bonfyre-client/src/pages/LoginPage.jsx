import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flame } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated, isLoading, error, clearError } = useAuthStore();

  const [formData, setFormData] = useState({
    usernameOrEmail: '',
    password: '',
  });

  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    return () => clearError();
  }, [clearError]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) clearError();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(formData);
    if (result.success) {
      toast.success('Welcome back to Bonfyre! 🔥');
    }
  };

  return (
    <div className="min-h-screen bg-discord-bg-main flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-discord-bg-dark rounded-lg shadow-2xl p-8 border border-discord-border">
        {/* Logo */}
        <div className="flex flex-col items-center mb-6">
          <div className="bg-discord-primary p-3 rounded-xl mb-3">
            <Flame className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-discord-text-primary">
            Welcome back
          </h1>
          <p className="text-discord-text-secondary text-sm mt-1">
            We're so excited to see you again!
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Username or Email"
            id="usernameOrEmail"
            value={formData.usernameOrEmail}
            onChange={handleChange}
            required
            autoComplete="username"
          />

          <Input
            label="Password"
            id="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            required
            autoComplete="current-password"
          />

          {error && (
            <div className="text-sm text-discord-red bg-red-950/30 border border-discord-red/30 rounded p-2">
              {error}
            </div>
          )}

          <Button type="submit" loading={isLoading} className="w-full mt-2">
            Log In
          </Button>
        </form>

        {/* Register link */}
        <div className="mt-6 text-sm text-discord-text-muted">
          Need an account?{' '}
          <Link to="/register" className="text-discord-primary hover:underline">
            Register
          </Link>
        </div>
      </div>
    </div>
  );
}