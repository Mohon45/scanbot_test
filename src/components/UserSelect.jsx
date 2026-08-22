import { useState } from 'react';
import toast from 'react-hot-toast';
import { useUser } from '../contexts/UserContext';
import { createOrGetUser } from '../services/api';

export default function UserSelect() {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useUser();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (username.trim().length < 2) return;
    setLoading(true);
    try {
      const user = await createOrGetUser(username.trim());
      login(user);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 w-full max-w-md shadow-2xl">
        <div className="mb-8">
          <div className="text-5xl mb-4">👟</div>
          <h1 className="text-3xl font-bold text-white">Sneaker Drop</h1>
          <p className="text-gray-400 mt-2">Enter your username to join live drops</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Choose a username"
            className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-indigo-500 transition-colors placeholder-gray-500"
            minLength={2}
            maxLength={50}
            required
            autoFocus
          />
          <button
            type="submit"
            disabled={loading || username.trim().length < 2}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-lg py-3 transition-colors"
          >
            {loading ? 'Joining...' : 'Enter Drop'}
          </button>
        </form>
      </div>
    </div>
  );
}
