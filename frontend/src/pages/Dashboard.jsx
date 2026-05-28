import React, { useState } from 'react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useAuthStore } from '../stores/useAuthStore';
import { StudentDashboard } from '../components/dashboard/StudentDashboard';
import { AdminDashboard } from '../components/dashboard/AdminDashboard';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { User, Shield, Sparkles } from 'lucide-react';

export const Dashboard = () => {
  const { user } = useAuthStore();
  const [activeRole, setActiveRole] = useState(user?.role || 'ORGANIZER');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState('');

  const handleCreateEvent = (e) => {
    e.preventDefault();
    alert(`Success: Event "${newEventTitle}" initialized in draft state.`);
    setNewEventTitle('');
    setIsModalOpen(false);
  };

  return (
    <PageWrapper className="space-y-6 animate-fade-in flex flex-col h-full">
      {/* 1. DEMO ROLE SWITCHER BANNER */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-3 bg-zinc-950/60 border border-card-border rounded-xl">
        <div className="flex items-center gap-2 text-[10px] sm:text-xs text-brand-muted font-semibold">
          <Sparkles className="h-4 w-4 text-brand-cyan animate-pulse" />
          <span>EVALUATION SUITE: SWAP DASHBOARD ROLES VIEW</span>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => setActiveRole('STUDENT')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeRole === 'STUDENT'
                ? 'bg-brand-cyanGlow border border-brand-cyan/35 text-white shadow-glow-cyan/5'
                : 'border border-card-border bg-black/25 text-brand-muted hover:text-white'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            Student View
          </button>
          
          <button
            onClick={() => setActiveRole('ORGANIZER')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeRole !== 'STUDENT'
                ? 'bg-brand-purpleGlow border border-brand-purple/35 text-white shadow-glow-purple/5'
                : 'border border-card-border bg-black/25 text-brand-muted hover:text-white'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            Admin View
          </button>
        </div>
      </div>

      {/* 2. DYNAMIC DASHBOARD RENDER */}
      <div className="flex-1">
        {activeRole === 'STUDENT' ? (
          <StudentDashboard userName={user?.name || 'Alex Mercer'} />
        ) : (
          <AdminDashboard onOpenCreateModal={() => setIsModalOpen(true)} />
        )}
      </div>

      {/* 3. EVENT CREATION MODAL DEMO */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title="Initialize New Event Space"
      >
        <form onSubmit={handleCreateEvent} className="space-y-4">
          <Input
            label="Event Space Title"
            type="text"
            placeholder="e.g. NextGen Web Conference"
            value={newEventTitle}
            onChange={(e) => setNewEventTitle(e.target.value)}
            required
            autoFocus
          />
          
          <div className="grid grid-cols-2 gap-4">
            <Input label="Event Date" type="date" required />
            <Input label="Ticket Capacity" type="number" placeholder="200" required />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-card-border/40 mt-4">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Initialize Space
            </Button>
          </div>
        </form>
      </Modal>
    </PageWrapper>
  );
};
