import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../stores/useAuthStore';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, CalendarDays, PlusCircle, ScanLine, BarChart3, Users, Star, Award, Search, MoreVertical, Radio, Sparkles } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useSocialStore } from '../../stores/useSocialStore';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Wallet, ArrowUpRight, ArrowDownRight, RefreshCcw } from 'lucide-react';

const MOCK_REVENUE_DATA = [
  { name: 'Week 1', revenue: 4000 },
  { name: 'Week 2', revenue: 3000 },
  { name: 'Week 3', revenue: 6000 },
  { name: 'Week 4', revenue: 8780 },
];

const MOCK_EVENTS = [
  { id: 1, title: 'TechNova Summit 2026', date: '2026-06-15', status: 'Published', registrations: 120, revenue: 4500 },
  { id: 2, title: 'AI Founders Meetup', date: '2026-06-22', status: 'Draft', registrations: 0, revenue: 0 },
];

const OverviewTab = () => {
  const { activities, fetchActivities, isLoadingActivities } = useSocialStore();

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  return (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <h2 className="text-2xl font-bold">Organizer Overview</h2>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card className="p-6 bg-white/5 backdrop-blur-md border-white/10">
        <p className="text-gray-400 text-sm">Total Events</p>
        <p className="text-3xl font-bold text-white">12</p>
      </Card>
      <Card className="p-6 bg-white/5 backdrop-blur-md border-white/10">
        <p className="text-gray-400 text-sm">Total Registrations</p>
        <p className="text-3xl font-bold text-[#00C896]">3,420</p>
      </Card>
      <Card className="p-6 bg-white/5 backdrop-blur-md border-white/10">
        <p className="text-gray-400 text-sm">Total Revenue</p>
        <p className="text-3xl font-bold text-[#6C47FF]">$42,500</p>
      </Card>
      <Card className="p-6 bg-white/5 backdrop-blur-md border-white/10">
        <p className="text-gray-400 text-sm">Avg Rating</p>
        <p className="text-3xl font-bold text-yellow-400 flex items-center gap-2">4.8 <Star className="w-5 h-5 fill-current" /></p>
      </Card>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="p-6 bg-white/5 border-white/10 lg:col-span-2">
        <h3 className="text-lg font-semibold mb-4">Revenue (Last 30 Days)</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={MOCK_REVENUE_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
              <XAxis dataKey="name" stroke="#a1a1aa" />
              <YAxis stroke="#a1a1aa" />
              <Tooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#ffffff20' }} />
              <Line type="monotone" dataKey="revenue" stroke="#6C47FF" strokeWidth={3} dot={{ r: 4, fill: '#6C47FF' }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
      
      <Card className="p-6 bg-white/5 border-white/10">
        <h3 className="text-lg font-semibold mb-4">Pending Actions</h3>
        <ul className="space-y-4">
          <li className="flex items-start gap-3 border-b border-white/10 pb-3">
            <div className="w-2 h-2 mt-2 rounded-full bg-yellow-500"></div>
            <div>
              <p className="font-medium">Publish "AI Founders Meetup"</p>
              <p className="text-xs text-gray-400">Currently in draft state.</p>
            </div>
          </li>
          <li className="flex items-start gap-3 border-b border-white/10 pb-3">
            <div className="w-2 h-2 mt-2 rounded-full bg-red-500"></div>
            <div>
              <p className="font-medium">Reply to 3 Reviews</p>
              <p className="text-xs text-gray-400">TechNova Summit 2026</p>
            </div>
          </li>
        </ul>
      </Card>
    </div>

    <Card className="p-6 bg-white/5 border-white/10">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-[#00C896]" />
        Community Activity Feed
      </h3>
      <div className="space-y-3">
        {isLoadingActivities ? (
          [1, 2, 3].map(item => (
            <div key={item} className="h-8 rounded-lg bg-white/5 animate-pulse" />
          ))
        ) : (
          activities.slice(0, 6).map(activity => (
            <div key={activity.id} className="flex items-center justify-between gap-4 border-b border-white/5 pb-3 last:border-none last:pb-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#6C47FF] to-[#00C896] flex items-center justify-center text-[10px] font-black text-white flex-shrink-0">
                  {activity.user?.name?.slice(0, 1) || 'E'}
                </div>
                <p className="text-sm font-semibold text-gray-300 truncate">{activity.text}</p>
              </div>
              <span className="text-xs text-gray-500 font-mono flex-shrink-0">{activity.time}</span>
            </div>
          ))
        )}
      </div>
    </Card>
  </div>
  );
};

const EventsManagerTab = () => (
  <div className="space-y-6">
    <div className="flex justify-between items-center">
      <h2 className="text-2xl font-bold">Events Manager</h2>
      <Button className="bg-[#6C47FF] hover:bg-[#5835e5]"><PlusCircle className="w-4 h-4 mr-2" /> Create Event</Button>
    </div>
    
    <div className="flex items-center gap-4 mb-4">
      <div className="relative flex-1 max-w-sm">
        <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
        <input type="text" placeholder="Search events..." className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white outline-none focus:border-[#6C47FF]" />
      </div>
      <Button variant="outline" className="border-white/20 hover:bg-white/10 text-sm">Filter</Button>
    </div>

    <div className="w-full overflow-x-auto rounded-lg border border-white/10 bg-white/5">
      <table className="w-full text-sm text-left">
        <thead className="bg-white/5 text-gray-400 border-b border-white/10">
          <tr>
            <th className="px-6 py-4 font-medium">Event Name</th>
            <th className="px-6 py-4 font-medium">Date</th>
            <th className="px-6 py-4 font-medium">Status</th>
            <th className="px-6 py-4 font-medium">Registrations</th>
            <th className="px-6 py-4 font-medium">Revenue</th>
            <th className="px-6 py-4 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {MOCK_EVENTS.map(ev => (
            <tr key={ev.id} className="border-b border-white/5 hover:bg-white/5">
              <td className="px-6 py-4 font-medium text-white">{ev.title}</td>
              <td className="px-6 py-4 text-gray-300">{ev.date}</td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 rounded-full text-xs ${ev.status === 'Published' ? 'bg-[#00C896]/20 text-[#00C896]' : 'bg-gray-500/20 text-gray-400'}`}>
                  {ev.status}
                </span>
              </td>
              <td className="px-6 py-4 text-gray-300">{ev.registrations}</td>
              <td className="px-6 py-4 text-gray-300">${ev.revenue}</td>
              <td className="px-6 py-4 text-right">
                <button className="text-gray-400 hover:text-white"><MoreVertical className="w-5 h-5" /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const CreateEventTab = () => (
  <div className="max-w-3xl space-y-6 pb-20">
    <h2 className="text-2xl font-bold">Create / Edit Event</h2>
    
    {/* Stepper Mock */}
    <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-4 text-sm">
      <div className="text-gray-500 hidden sm:block">1. Basic Info</div>
      <div className="text-[#00C896] font-medium border-b-2 border-[#00C896] pb-4 -mb-[18px]">2. Tickets Setup</div>
      <div className="text-gray-500">3. Form Questions</div>
      <div className="text-gray-500">4. Publish</div>
    </div>

    <Card className="p-6 bg-white/5 border-white/10 space-y-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-lg">Ticket Tiers</h3>
        <Button className="bg-[#6C47FF] hover:bg-[#5835e5] text-xs py-1"><PlusCircle className="w-3 h-3 mr-1" /> Add Tier</Button>
      </div>

      <div className="space-y-4">
        <div className="border border-white/10 rounded-lg p-4 bg-black/40">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h4 className="font-bold text-[#00C896]">Early Bird</h4>
              <p className="text-xs text-gray-400">Available until Aug 1, 2026</p>
            </div>
            <span className="font-mono font-bold">$49.99</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-1">
               <label className="text-xs text-gray-500">Quantity Total</label>
               <input type="number" defaultValue="100" className="w-full bg-white/5 border border-white/10 rounded p-1 text-sm text-white outline-none" />
             </div>
             <div className="space-y-1">
               <label className="text-xs text-gray-500">Max per user</label>
               <input type="number" defaultValue="2" className="w-full bg-white/5 border border-white/10 rounded p-1 text-sm text-white outline-none" />
             </div>
          </div>
        </div>

        <div className="border border-white/10 rounded-lg p-4 bg-black/40">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h4 className="font-bold">General Admission</h4>
              <p className="text-xs text-gray-400">Available until Aug 15, 2026</p>
            </div>
            <span className="font-mono font-bold">$99.99</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-1">
               <label className="text-xs text-gray-500">Quantity Total</label>
               <input type="number" defaultValue="500" className="w-full bg-white/5 border border-white/10 rounded p-1 text-sm text-white outline-none" />
             </div>
             <div className="space-y-1">
               <label className="text-xs text-gray-500">Max per user</label>
               <input type="number" defaultValue="4" className="w-full bg-white/5 border border-white/10 rounded p-1 text-sm text-white outline-none" />
             </div>
          </div>
        </div>

        <div className="border border-white/10 rounded-lg p-4 bg-black/40">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h4 className="font-bold text-[#6C47FF]">VIP Access</h4>
              <p className="text-xs text-gray-400">Includes backstage & merch</p>
            </div>
            <span className="font-mono font-bold">$199.99</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-1">
               <label className="text-xs text-gray-500">Quantity Total</label>
               <input type="number" defaultValue="50" className="w-full bg-white/5 border border-white/10 rounded p-1 text-sm text-white outline-none" />
             </div>
             <div className="space-y-1">
               <label className="text-xs text-gray-500">Max per user</label>
               <input type="number" defaultValue="2" className="w-full bg-white/5 border border-white/10 rounded p-1 text-sm text-white outline-none" />
             </div>
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-white/10 mt-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-lg">Attendee Form Questions</h3>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center bg-white/5 p-3 rounded-lg border border-white/10">
            <span className="text-sm">T-Shirt Size (Multiple Choice)</span>
            <span className="text-xs text-brand-cyan bg-brand-cyanGlow px-2 py-0.5 rounded">Required</span>
          </div>
          <div className="flex justify-between items-center bg-white/5 p-3 rounded-lg border border-white/10">
            <span className="text-sm">Dietary Restrictions (Short Text)</span>
            <span className="text-xs text-gray-400 bg-white/10 px-2 py-0.5 rounded">Optional</span>
          </div>
        </div>
      </div>

      <div className="pt-4 flex justify-between">
        <Button variant="outline" className="border-white/20 text-gray-300">Previous Step</Button>
        <Button className="bg-[#6C47FF] hover:bg-[#5835e5]">Save & Next</Button>
      </div>
    </Card>
  </div>
);

const CheckinTab = () => (
  <div className="space-y-6 max-w-4xl mx-auto">
    <div className="flex justify-between items-center">
      <h2 className="text-2xl font-bold">QR Check-in Scanner</h2>
      <select className="bg-white/5 border border-white/10 rounded-md p-2 text-sm text-white outline-none">
        <option>TechNova Summit 2026</option>
      </select>
    </div>
    <Card className="p-8 bg-white/5 border-white/10 flex flex-col items-center justify-center">
      <div className="w-64 h-64 border-4 border-dashed border-[#00C896] rounded-xl flex items-center justify-center bg-black/50 relative overflow-hidden mb-6">
        <div className="absolute inset-0 bg-gradient-to-b from-[#00C896]/20 to-transparent opacity-50 animate-pulse"></div>
        <ScanLine className="w-16 h-16 text-[#00C896] opacity-50" />
        <p className="absolute bottom-4 text-xs font-mono text-[#00C896]">CAMERA ACTIVE</p>
      </div>
      <p className="text-gray-400 text-center max-w-sm mb-6">Point your camera at the attendee's ticket QR code to check them in automatically.</p>
      
      <div className="w-full max-w-sm">
        <div className="flex justify-between text-sm mb-1">
          <span className="text-white font-medium">Check-in Progress</span>
          <span className="text-[#00C896]">145 / 300</span>
        </div>
        <div className="w-full bg-white/10 rounded-full h-2">
          <div className="bg-[#00C896] h-2 rounded-full" style={{ width: '48%' }}></div>
        </div>
      </div>
    </Card>
  </div>
);

const AnalyticsTab = () => (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold">Event Analytics</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="p-6 bg-white/5 border-white/10 h-80">
        <h3 className="text-lg font-semibold mb-4 text-center">Registrations Over Time</h3>
        <ResponsiveContainer width="100%" height="80%">
          <LineChart data={MOCK_REVENUE_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
            <XAxis dataKey="name" stroke="#a1a1aa" />
            <YAxis stroke="#a1a1aa" />
            <Tooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#ffffff20' }} />
            <Line type="monotone" dataKey="revenue" stroke="#00C896" strokeWidth={3} />
          </LineChart>
        </ResponsiveContainer>
      </Card>
      <Card className="p-6 bg-white/5 border-white/10 h-80 flex flex-col items-center justify-center text-center">
         <h3 className="text-lg font-semibold mb-4">Attendee Demographics</h3>
         <div className="w-40 h-40 rounded-full border-8 border-t-[#6C47FF] border-r-[#00C896] border-b-yellow-400 border-l-pink-500"></div>
         <p className="text-sm text-gray-400 mt-4">Data processing from registrants...</p>
      </Card>
    </div>
  </div>
);

const AttendeesTab = () => (
  <div className="space-y-6">
    <div className="flex justify-between items-center">
      <h2 className="text-2xl font-bold">Attendee Manager</h2>
      <Button variant="outline" className="border-white/20"><Download className="w-4 h-4 mr-2" /> Export CSV</Button>
    </div>
    <div className="w-full overflow-x-auto rounded-lg border border-white/10 bg-white/5">
      <table className="w-full text-sm text-left">
        <thead className="bg-white/5 text-gray-400 border-b border-white/10">
          <tr>
            <th className="px-6 py-4 font-medium">Name</th>
            <th className="px-6 py-4 font-medium">Ticket Type</th>
            <th className="px-6 py-4 font-medium">Status</th>
            <th className="px-6 py-4 font-medium">Check-in</th>
          </tr>
        </thead>
        <tbody>
          {[1,2,3].map(i => (
            <tr key={i} className="border-b border-white/5 hover:bg-white/5">
              <td className="px-6 py-4 font-medium text-white">Attendee {i}</td>
              <td className="px-6 py-4 text-gray-300">VIP Pass</td>
              <td className="px-6 py-4 text-[#00C896]">Paid</td>
              <td className="px-6 py-4"><span className="px-2 py-1 bg-white/10 rounded-full text-xs">Pending</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const ReviewsTab = () => (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold">Reviews & Ratings</h2>
    <div className="grid gap-4">
      {[1,2].map(i => (
        <Card key={i} className="p-6 bg-white/5 border-white/10">
          <div className="flex justify-between mb-2">
            <div className="font-bold">John Doe <span className="text-xs text-gray-500 ml-2">TechNova Summit</span></div>
            <div className="flex text-yellow-400"><Star className="w-4 h-4 fill-current"/></div>
          </div>
          <p className="text-gray-300 text-sm">Great organization, smooth check-in!</p>
          <div className="mt-4 pt-4 border-t border-white/10">
             <input type="text" placeholder="Reply to review..." className="w-full bg-transparent border-none outline-none text-sm text-white" />
          </div>
        </Card>
      ))}
    </div>
  </div>
);

const CertificatesTab = () => (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold">Certificate Manager</h2>
    <Card className="p-8 bg-white/5 border-white/10 text-center">
      <Award className="w-16 h-16 mx-auto mb-4 text-[#6C47FF]" />
      <h3 className="text-xl font-bold mb-2">Issue Certificates</h3>
      <p className="text-gray-400 max-w-md mx-auto mb-6">Automatically generate and email certificates to all attendees who checked in to your completed events.</p>
      <select className="bg-white/5 border border-white/10 rounded-md p-2 text-sm text-white outline-none block w-64 mx-auto mb-4">
        <option>Select Completed Event...</option>
      </select>
      <Button className="bg-[#6C47FF] hover:bg-[#5835e5]">Generate & Send (145)</Button>
    </Card>
  </div>
);

const WalletBillingTab = () => (
  <div className="space-y-6">
    <div className="flex justify-between items-center">
      <h2 className="text-2xl font-bold">Wallet & Billing</h2>
      <Button className="bg-[#6C47FF] hover:bg-[#5835e5]"><Wallet className="w-4 h-4 mr-2" /> Connect Stripe</Button>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card className="p-6 bg-white/5 border-white/10">
        <p className="text-sm text-gray-400 font-bold uppercase tracking-wider mb-2">Pending Payout</p>
        <div className="text-3xl font-bold text-white mb-2">$8,450.00</div>
        <p className="text-xs text-emerald-400 flex items-center gap-1"><ArrowUpRight className="w-3 h-3"/> Scheduled for tomorrow</p>
      </Card>
      
      <Card className="p-6 bg-white/5 border-white/10">
        <p className="text-sm text-gray-400 font-bold uppercase tracking-wider mb-2">Lifetime Earnings</p>
        <div className="text-3xl font-bold text-white mb-2">$42,500.00</div>
        <p className="text-xs text-gray-400">Since Jan 2026</p>
      </Card>

      <Card className="p-6 bg-[#6C47FF]/10 border-[#6C47FF]/30 border-2">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#6C47FF]/20 rounded-lg"><Wallet className="w-6 h-6 text-[#6C47FF]" /></div>
          <div>
            <h4 className="font-bold text-white">Stripe Express</h4>
            <p className="text-xs text-[#6C47FF]">Not Connected</p>
          </div>
        </div>
        <p className="text-xs text-gray-300 mb-4">Connect your bank account to receive automated payouts directly from EventSphere.</p>
        <Button className="w-full bg-[#6C47FF] hover:bg-[#5835e5] text-xs">Complete Onboarding</Button>
      </Card>
    </div>

    <Card className="p-6 bg-white/5 border-white/10 mt-8">
      <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
        <h3 className="font-bold text-lg">Recent Transactions</h3>
        <Button variant="outline" className="text-xs border-white/20"><RefreshCcw className="w-3 h-3 mr-2" /> Sync</Button>
      </div>
      
      <div className="space-y-4">
        {[
          { id: 'tx_1', name: 'Ticket Purchase - TechNova VIP', amount: '+$199.99', status: 'Cleared', date: 'Today, 14:30' },
          { id: 'tx_2', name: 'Ticket Purchase - Early Bird', amount: '+$49.99', status: 'Cleared', date: 'Today, 11:15' },
          { id: 'tx_3', name: 'Stripe Payout to Bank ****4592', amount: '-$12,400.00', status: 'Processing', date: 'Yesterday' },
        ].map(tx => (
          <div key={tx.id} className="flex justify-between items-center p-4 bg-black/40 rounded-lg border border-white/5">
            <div className="flex items-center gap-4">
              <div className={`p-2 rounded-full ${tx.amount.startsWith('+') ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                {tx.amount.startsWith('+') ? <ArrowDownRight className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
              </div>
              <div>
                <p className="font-bold text-sm text-white">{tx.name}</p>
                <p className="text-xs text-gray-400">{tx.date} • <span className={tx.status === 'Cleared' ? 'text-emerald-400' : 'text-yellow-400'}>{tx.status}</span></p>
              </div>
            </div>
            <span className={`font-mono font-bold ${tx.amount.startsWith('+') ? 'text-emerald-400' : 'text-rose-400'}`}>{tx.amount}</span>
          </div>
        ))}
      </div>
    </Card>
  </div>
);

export const OrganizerDashboard = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'events', label: 'Events Manager', icon: CalendarDays },
    { id: 'create', label: 'Create Event', icon: PlusCircle },
    { id: 'checkin', label: 'QR Check-in', icon: ScanLine },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'attendees', label: 'Attendees', icon: Users },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'certificates', label: 'Certificates', icon: Award },
    { id: 'wallet', label: 'Wallet & Billing', icon: Wallet },
    { id: 'live', label: 'Live Activities', icon: Radio, live: true },
  ];

  return (
    <div className="flex min-h-screen bg-[#0a0a0a] text-white">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 p-6 hidden md:flex flex-col gap-2">
        <div className="mb-8 px-4">
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#6C47FF] to-[#00C896]">EventSphere</h1>
          <p className="text-xs text-gray-400 uppercase tracking-widest mt-1">Organizer</p>
        </div>
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => tab.id === 'live' ? navigate('/live') : setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive ? 'bg-[#6C47FF]/20 text-[#6C47FF]' : tab.live ? 'text-red-400 hover:bg-red-500/10' : 'hover:bg-white/5 text-gray-400 hover:text-white'}`}
            >
              <Icon className={`w-5 h-5 ${tab.live ? 'animate-pulse' : ''}`} />
              <span className="font-medium text-sm">{tab.label}</span>
              {tab.live && (
                <span className="ml-auto px-1.5 py-0.5 bg-red-500/20 text-red-400 text-[9px] font-black rounded-full border border-red-500/30">LIVE</span>
              )}
            </button>
          );
        })}
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {activeTab === 'overview' && <OverviewTab />}
          {activeTab === 'events' && <EventsManagerTab />}
          {activeTab === 'create' && <CreateEventTab />}
          {activeTab === 'checkin' && <CheckinTab />}
          {activeTab === 'analytics' && <AnalyticsTab />}
          {activeTab === 'attendees' && <AttendeesTab />}
          {activeTab === 'reviews' && <ReviewsTab />}
          { activeTab === 'certificates' && <CertificatesTab /> }
          { activeTab === 'wallet' && <WalletBillingTab /> }
        </div>
      </main>
    </div>
  );
};
