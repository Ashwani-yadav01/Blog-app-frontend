import { useState} from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiService } from '../services/apiService';
import { useAuth } from '../components/AuthContext';

const VerifyOtpPage = () => {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();
  const [searchParams] = useSearchParams();

  const email = searchParams.get('email') || '';
  const password = searchParams.get('password') || '';

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!otp) {
      setError('Please enter the OTP');
      return;
    }
    setIsLoading(true);
    try {
      const message = await apiService.verifyAccount(email, otp);
      alert(message); // "OTP verified you can login"
      await login(email, password); // login after verification
      navigate('/'); // redirect to home
    } catch (err: any) {
      setError(err?.message || 'OTP verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setIsLoading(true);
    setError('');
    try {
      const message = await apiService.regenerateOtp(email);
      alert(message);
    } catch (err: any) {
      setError(err?.message || 'Failed to resend OTP');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Verify your account
        </h2>
        <form className="mt-8 space-y-6" onSubmit={handleVerify}>
          <input
            type="text"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
            className="w-full px-3 py-2 border rounded"
            disabled={isLoading}
          />
          {error && <div className="text-red-600">{error}</div>}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2 px-4 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50"
          >
            {isLoading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </form>
        <button
          onClick={handleResend}
          disabled={isLoading}
          className="w-full py-2 px-4 mt-2 bg-gray-600 text-white rounded hover:bg-gray-700 disabled:opacity-50"
        >
          Resend OTP
        </button>
      </div>
    </div>
  );
};

export default VerifyOtpPage;
