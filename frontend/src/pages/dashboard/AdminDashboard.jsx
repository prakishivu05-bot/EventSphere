import React, { useState } from 'react';
import { useAuthStore } from '../../stores/useAuthStore';
import { LayoutDashboard, Users, Calendar, Tags, DollarSign, Megaphone, StarHalf, Settings, Search, ShieldAlert, CheckCircle, Ban, Trash2, Edit } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const MOCK_SIGNUPS_DATA = [
  { name: 'Mon', signups: 120 },
  { name: 'Tue', signups: 150 },
  { name: 'Wed', signups: 180 },
  { name: 'Thu', signups: 140 },
  { name: 'Fri', signups: 210 },
  { name: 'Sat', signups: 300 },
  { name: 'Sun', signups: 280 },
];

const MOCK_USERS = [
  { id: 1, name: 'Alice Smith', email: 'alice@example.com', role: 'ORGANIZER', status: 'Active', joined: '2026-01-15' },
  { id: 2, name: 'Bob Jones', email: 'bob@example.com', role: 'USER', status: 'Suspended', joined: '2026-03-22' },
];

const MOCK_EVENTS = [
  { id: 1, title: 'Global Tech Summit', organizer: 'Alice Smith', status: 'Published', date: '2026-07-10' },
  { id: 2, title: 'Crypto Night', organizer: 'Crypto Inc', status: 'Flagged', date: '2026-08-05' },
];

const PlatformOverviewTab = () => (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold">Platform Overview</h2>
    
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card className="p-6 bg-white/5 backdrop-blur-md border-white/10">
        <p className="text-gray-400 text-sm">Total Users</p>
        <p className="text-3xl font-bold text-white">45,210</p>
      </Card>
      <Card className="p-6 bg-white/5 backdrop-blur-md border-white/10">
        <p className="text-gray-400 text-sm">Organizers</p>
        <p className="text-3xl font-bold text-white">1,240</p>
      </Card>
      <Card className="p-6 bg-white/5 backdrop-blur-md border-white/10">
        <p className="text-gray-400 text-sm">Active Events</p>
        <p className="text-3xl font-bold text-[#00C896]">354</p>
      </Card>
      <Card className="p-6 bg-white/5 backdrop-blur-md border-white/10">
        <p className="text-gray-400 text-sm">Total Platform Revenue</p>
        <p className="text-3xl font-bold text-[#6C47FF]">$1.2M</p>
      </Card>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="p-6 bg-white/5 border-white/10 lg:col-span-2 h-80">
        <h3 className="text-lg font-semibold mb-4">New Signups (This Week)</h3>
        <ResponsiveContainer width="100%" height="80%">
          <LineChart data={MOCK_SIGNUPS_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
            <XAxis dataKey="name" stroke="#a1a1aa" />
            <YAxis stroke="#a1a1aa" />
            <Tooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#ffffff20' }} />
            <Line type="monotone" dataKey="signups" stroke="#6C47FF" strokeWidth={3} dot={{ r: 4, fill: '#6C47FF' }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </Card>
      
      <Card className="p-6 bg-white/5 border-white/10 h-80 overflow-y-auto">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><ShieldAlert className="w-5 h-5 text-red-500"/> Recent Flagged Content</h3>
        <ul className="space-y-4">
          <li className="p-3 bg-red-500/10 rounded-lg border border-red-500/20">
            <p className="font-medium text-sm text-red-400">Review flagged for spam</p>
            <p className="text-xs text-gray-400 mt-1">By User #4412 on event "Crypto Night"</p>
          </li>
          <li className="p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
            <p className="font-medium text-sm text-yellow-400">Event reported: Misleading title</p>
            <p className="text-xs text-gray-400 mt-1">"Free iPhone Giveaway" by User #902</p>
          </li>
        </ul>
      </Card>
    </div>
  </div>
);

const UserManagementTab = () => (
  <div className="space-y-6">
    <div className="flex justify-between items-center">
      <h2 className="text-2xl font-bold">User Management</h2>
      <div className="relative flex-1 max-w-sm ml-4">
        <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
        <input type="text" placeholder="Search users by name or email..." className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white outline-none focus:border-[#6C47FF]" />
      </div>
    </div>
    
    <div className="w-full overflow-x-auto rounded-lg border border-white/10 bg-white/5">
      <table className="w-full text-sm text-left">
        <thead className="bg-white/5 text-gray-400 border-b border-white/10">
          <tr>
            <th className="px-6 py-4 font-medium">Name</th>
            <th className="px-6 py-4 font-medium">Email</th>
            <th className="px-6 py-4 font-medium">Role</th>
            <th className="px-6 py-4 font-medium">Status</th>
            <th className="px-6 py-4 font-medium">Joined</th>
            <th className="px-6 py-4 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {MOCK_USERS.map(u => (
            <tr key={u.id} className="border-b border-white/5 hover:bg-white/5">
              <td className="px-6 py-4 font-medium text-white">{u.name}</td>
              <td className="px-6 py-4 text-gray-300">{u.email}</td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 rounded-full text-[10px] uppercase tracking-wider ${u.role === 'ORGANIZER' ? 'bg-[#6C47FF]/20 text-[#6C47FF]' : 'bg-gray-500/20 text-gray-400'}`}>
                  {u.role}
                </span>
              </td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 rounded-full text-xs ${u.status === 'Active' ? 'bg-[#00C896]/20 text-[#00C896]' : 'bg-red-500/20 text-red-400'}`}>
                  {u.status}
                </span>
              </td>
              <td className="px-6 py-4 text-gray-300">{u.joined}</td>
              <td className="px-6 py-4 text-right space-x-2">
                <button className="text-gray-400 hover:text-white" title="Edit Role"><Edit className="w-4 h-4 inline" /></button>
                <button className="text-red-400 hover:text-red-300" title={u.status === 'Active' ? 'Suspend' : 'Activate'}><Ban className="w-4 h-4 inline" /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const EventModerationTab = () => (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold">Event Moderation</h2>
    <div className="w-full overflow-x-auto rounded-lg border border-white/10 bg-white/5">
      <table className="w-full text-sm text-left">
        <thead className="bg-white/5 text-gray-400 border-b border-white/10">
          <tr>
            <th className="px-6 py-4 font-medium">Event Title</th>
            <th className="px-6 py-4 font-medium">Organizer</th>
            <th className="px-6 py-4 font-medium">Date</th>
            <th className="px-6 py-4 font-medium">Status</th>
            <th className="px-6 py-4 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {MOCK_EVENTS.map(ev => (
            <tr key={ev.id} className="border-b border-white/5 hover:bg-white/5">
              <td className="px-6 py-4 font-medium text-white">{ev.title}</td>
              <td className="px-6 py-4 text-gray-300">{ev.organizer}</td>
              <td className="px-6 py-4 text-gray-300">{ev.date}</td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 rounded-full text-xs ${ev.status === 'Published' ? 'bg-[#00C896]/20 text-[#00C896]' : 'bg-yellow-500/20 text-yellow-500'}`}>
                  {ev.status}
                </span>
              </td>
              <td className="px-6 py-4 text-right space-x-2">
                <button className="text-[#00C896] hover:text-[#00C896]/80" title="Approve"><CheckCircle className="w-4 h-4 inline" /></button>
                <button className="text-yellow-400 hover:text-yellow-300" title="Feature"><StarHalf className="w-4 h-4 inline" /></button>
                <button className="text-red-400 hover:text-red-300" title="Remove"><Trash2 className="w-4 h-4 inline" /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const CategoryManagementTab = () => (
  <div className="space-y-6 max-w-3xl">
    <div className="flex justify-between items-center">
      <h2 className="text-2xl font-bold">Category & Tag Management</h2>
      <Button className="bg-[#6C47FF] hover:bg-[#5835e5]">Add Category</Button>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {['Technology', 'Music', 'Business', 'Sports', 'Art', 'Food'].map((cat, i) => (
        <Card key={i} className="p-4 bg-white/5 border-white/10 flex justify-between items-center">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-md bg-white/10 flex items-center justify-center font-bold text-xs">{cat.charAt(0)}</div>
             <span className="font-medium">{cat}</span>
          </div>
          <div className="space-x-2">
             <button className="text-gray-400 hover:text-white"><Edit className="w-4 h-4 inline" /></button>
             <button className="text-red-400 hover:text-red-300"><Trash2 className="w-4 h-4 inline" /></button>
          </div>
        </Card>
      ))}
    </div>
  </div>
);

const NotificationBroadcasterTab = () => (
  <div className="space-y-6 max-w-2xl">
    <h2 className="text-2xl font-bold">Notification Broadcaster</h2>
    <Card className="p-6 bg-white/5 border-white/10 space-y-6">
      <p className="text-gray-400 text-sm">Send a system-wide notification to target user groups. This will appear in their in-app bell menu and optionally send an email.</p>
      
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-400">Target Audience</label>
        <select className="w-full bg-white/5 border border-white/10 rounded-md p-2 text-white outline-none focus:border-[#6C47FF]">
          <option>All Users</option>
          <option>Organizers Only</option>
          <option>Attendees Only</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-400">Notification Title</label>
        <input type="text" className="w-full bg-white/5 border border-white/10 rounded-md p-2 text-white outline-none focus:border-[#6C47FF]" placeholder="e.g. Platform Maintenance Notice" />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-400">Message Content</label>
        <textarea rows={4} className="w-full bg-white/5 border border-white/10 rounded-md p-2 text-white outline-none focus:border-[#6C47FF]" placeholder="Type your broadcast message..."></textarea>
      </div>
      
      <div className="flex items-center gap-2 text-sm text-gray-300">
        <input type="checkbox" className="w-4 h-4 rounded border-gray-600 bg-gray-700" />
        <span>Also send as an email blast (Warning: Impacts server quotas)</span>
      </div>

      <div className="pt-4 border-t border-white/10">
        <Button className="w-full bg-[#00C896] hover:bg-[#00b085] text-black font-bold">Broadcast Now</Button>
      </div>
    </Card>
  </div>
);

const PlatformSettingsTab = () => (
  <div className="space-y-6 max-w-2xl">
    <h2 className="text-2xl font-bold">Platform Settings</h2>
    <Card className="p-6 bg-white/5 border-white/10 space-y-6">
      <div className="space-y-4">
        <h3 className="font-semibold text-lg border-b border-white/10 pb-2">General Settings</h3>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-400">Site Name</label>
          <input type="text" defaultValue="EventSphere AI" className="w-full bg-white/5 border border-white/10 rounded-md p-2 text-white outline-none focus:border-[#6C47FF]" />
        </div>
      </div>

      <div className="space-y-4 pt-4">
        <h3 className="font-semibold text-lg border-b border-white/10 pb-2">Feature Flags</h3>
        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
          <div>
            <p className="font-medium">AI Recommendations Engine</p>
            <p className="text-xs text-gray-400">Uses OpenAI to suggest events.</p>
          </div>
          <div className="w-12 h-6 bg-[#00C896] rounded-full relative cursor-pointer">
             <div className="w-4 h-4 bg-white rounded-full absolute right-1 top-1"></div>
          </div>
        </div>
        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
          <div>
            <p className="font-medium">Certificate Generation</p>
            <p className="text-xs text-gray-400">Allows organizers to issue PDF certificates.</p>
          </div>
          <div className="w-12 h-6 bg-[#00C896] rounded-full relative cursor-pointer">
             <div className="w-4 h-4 bg-white rounded-full absolute right-1 top-1"></div>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-white/10 text-right">
        <Button className="bg-[#6C47FF] hover:bg-[#5835e5]">Save Configuration</Button>
      </div>
    </Card>
  </div>
);

const RevenueReportsTab = () => (
  <div className="space-y-6">
    <div className="flex justify-between items-center">
      <h2 className="text-2xl font-bold">Revenue Reports</h2>
      <Button variant="outline" className="border-white/20"><Download className="w-4 h-4 mr-2" /> Export CSV/PDF</Button>
    </div>
    
    <Card className="p-6 bg-white/5 border-white/10 mb-6">
      <div className="flex gap-4">
        <div className="flex-1">
          <label className="text-sm font-medium text-gray-400">Date Range</label>
          <select className="w-full mt-1 bg-white/5 border border-white/10 rounded-md p-2 text-white outline-none">
            <option>Last 30 Days</option>
            <option>This Year</option>
            <option>All Time</option>
          </select>
        </div>
      </div>
    </Card>

    <div className="w-full overflow-x-auto rounded-lg border border-white/10 bg-white/5">
      <table className="w-full text-sm text-left">
        <thead className="bg-white/5 text-gray-400 border-b border-white/10">
          <tr>
            <th className="px-6 py-4 font-medium">Organizer Name</th>
            <th className="px-6 py-4 font-medium">Total Events</th>
            <th className="px-6 py-4 font-medium">Gross Revenue</th>
            <th className="px-6 py-4 font-medium text-[#00C896]">Platform Cut (5%)</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-white/5 hover:bg-white/5">
            <td className="px-6 py-4 font-medium text-white">Alice Smith</td>
            <td className="px-6 py-4 text-gray-300">4</td>
            <td className="px-6 py-4 text-gray-300">$10,000</td>
            <td className="px-6 py-4 text-[#00C896]">$500</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
);

const ReviewModerationTab = () => (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold">Review Moderation</h2>
    <div className="grid gap-4">
      {[1, 2].map(i => (
        <Card key={i} className="p-6 bg-white/5 border-white/10">
          <div className="flex justify-between mb-2">
            <div className="font-bold text-red-400 flex items-center gap-2"><ShieldAlert className="w-4 h-4" /> Reported by 3 users</div>
            <div className="space-x-2">
               <Button variant="outline" className="text-xs border-white/20 hover:bg-white/10">Ignore</Button>
               <Button variant="outline" className="text-xs text-red-400 border-red-500/30 hover:bg-red-500/10">Delete & Ban</Button>
            </div>
          </div>
          <p className="text-gray-300 text-sm mt-4">"This event was a complete scam, do not buy tickets!" - User #1022</p>
        </Card>
      ))}
    </div>
  </div>
);

export const AdminDashboard = () => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('overview');

  const tabs = [
    { id: 'overview', label: 'Platform Overview', icon: LayoutDashboard },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'events', label: 'Event Moderation', icon: Calendar },
    { id: 'categories', label: 'Categories & Tags', icon: Tags },
    { id: 'revenue', label: 'Revenue Reports', icon: DollarSign },
    { id: 'broadcast', label: 'Broadcast', icon: Megaphone },
    { id: 'reviews', label: 'Review Moderation', icon: StarHalf },
    { id: 'settings', label: 'Platform Settings', icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-[#0a0a0a] text-white">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 p-6 hidden md:flex flex-col gap-2">
        <div className="mb-8 px-4">
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#6C47FF] to-[#00C896]">EventSphere</h1>
          <p className="text-xs text-red-400 uppercase tracking-widest mt-1 font-bold">Admin Panel</p>
        </div>
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive ? 'bg-[#6C47FF]/20 text-[#6C47FF]' : 'hover:bg-white/5 text-gray-400 hover:text-white'}`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium text-sm">{tab.label}</span>
            </button>
          );
        })}
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {activeTab === 'overview' && <PlatformOverviewTab />}
          {activeTab === 'users' && <UserManagementTab />}
          {activeTab === 'events' && <EventModerationTab />}
          {activeTab === 'categories' && <CategoryManagementTab />}
          {activeTab === 'revenue' && <RevenueReportsTab />}
          {activeTab === 'broadcast' && <NotificationBroadcasterTab />}
          {activeTab === 'reviews' && <ReviewModerationTab />}
          {activeTab === 'settings' && <PlatformSettingsTab />}
        </div>
      </main>
    </div>
  );
};
