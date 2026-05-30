import React, { useState } from 'react';
import { useAuthStore } from '../../stores/useAuthStore';
import { api } from '../../api/axiosInstance';
import { DigitalTicket } from './DigitalTicket';

export const TicketModal = ({ event, isOpen, onClose }) => {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successRegistration, setSuccessRegistration] = useState(null);

  if (!isOpen) return null;

  const handleRegister = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.post('/registrations', {
        eventId: event.id,
        attendeeId: user.id
      });
      setSuccessRegistration(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-card-border p-6 rounded-2xl w-full max-w-md mx-4 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-zinc-400 hover:text-white">✕</button>
        
        {!successRegistration ? (
          <>
            <h2 className="text-2xl font-bold mb-4">Complete Registration</h2>
            <p className="text-brand-muted mb-6">You are registering for <strong>{event.title}</strong>.</p>
            
            {error && <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded mb-4">{error}</div>}
            
            <button 
              onClick={handleRegister} 
              disabled={loading}
              className="w-full bg-brand-cyan text-black font-bold py-3 rounded-lg hover:brightness-110 disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Confirm Ticket'}
            </button>
          </>
        ) : (
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4 text-green-400">Registration Successful!</h2>
            <DigitalTicket registration={successRegistration} />
          </div>
        )}
      </div>
    </div>
  );
};
