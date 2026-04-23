import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flame } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, isAuthenticated, isLoading, error, clearError } = useAuthStore();

  const [formData, setFormData] = useState({
    email: '',
    username: '',
    displayName: '',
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
    const result = await register(formData);
    if (result.success) {
      toast.success('Welcome to Bonfyre! 🔥');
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
            Create an account
          </h1>
          <p className="text-discord-text-secondary text-sm mt-1">
            Join the Bonfyre community 🔥
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Email"
            id="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
            autoComplete="email"
          />

          <Input
            label="Username"
            id="username"
            value={formData.username}
            onChange={handleChange}
            required
            autoComplete="username"
            placeholder="3+ chars, letters/numbers/_"
          />

          <Input
            label="Display Name (optional)"
            id="displayName"
            value={formData.displayName}
            onChange={handleChange}
            autoComplete="name"
          />

          <Input
            label="Password"
            id="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            required
            autoComplete="new-password"
            placeholder="Minimum 6 characters"
          />

          {error && (
            <div className="text-sm text-discord-red bg-red-950/30 border border-discord-red/30 rounded p-2">
              {error}
            </div>
          )}

          <Button type="submit" loading={isLoading} className="w-full mt-2">
            Continue
          </Button>
        </form>

        {/* Login link */}
        <div className="mt-6 text-sm text-discord-text-muted">
          <Link to="/login" className="text-discord-primary hover:underline">
            Already have an account?
          </Link>
        </div>
      </div>
    </div>
  );
}