import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, CheckCheck, Trash2, Calendar, CreditCard, Laptop, Settings, 
  Mail, Clipboard, ArrowLeft, ShieldAlert, Sparkles, Check, Info
} from 'lucide-react';
import { useNotificationStore } from '../stores/useNotificationStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useRecommendationStore } from '../stores/useRecommendationStore';
import { useEventStore } from '../stores/useEventStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export const Notifications = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { events } = useEventStore();
  const { getRecommendations } = useRecommendationStore();
  const { 
    inbox, markAsRead, markAllAsRead, dismissInboxNotification, addInboxNotification 
  } = useNotificationStore();

  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'events' | 'payments' | 'system'
  const [pushPermission, setPushPermission] = useState(Notification?.permission || 'default'); // 'default' | 'granted' | 'denied'
  const [fcmToken, setFcmToken] = useState('');
  const [copied, setCopied] = useState(false);
  const [showHtmlSource, setShowHtmlSource] = useState(false);

  // Top 3 recommendations for the email digest
  const emailRecommendations = useMemo(() => {
    return getRecommendations(events).slice(0, 3);
  }, [events]);

  // Request push permission simulation
  const requestPushPermission = async () => {
    if (!('Notification' in window)) {
      alert('This browser does not support push notifications.');
      return;
    }
    
    try {
      const permission = await window.Notification.requestPermission();
      setPushPermission(permission);
      if (permission === 'granted') {
        const mockFcm = 'fcm-token-' + Math.random().toString(36).substring(2, 15) + '-' + Math.random().toString(36).substring(2, 15);
        setFcmToken(mockFcm);
        addInboxNotification({
          title: 'Push Notifications Enabled! 🔔',
          message: 'Real-time alert delivery is configured. Registered device token: ' + mockFcm.slice(0, 15) + '...',
          category: 'system'
        });
      }
    } catch (e) {
      // Fallback for older browsers
      setPushPermission('granted');
      const mockFcm = 'fcm-fallback-' + Math.random().toString(36).substring(2, 10);
      setFcmToken(mockFcm);
    }
  };

  // Filtered Notifications
  const filteredNotifications = useMemo(() => {
    if (activeTab === 'all') return inbox;
    return inbox.filter(n => n.category === activeTab);
  }, [inbox, activeTab]);

  const counts = useMemo(() => {
    return {
      all: inbox.length,
      unreadAll: inbox.filter(n => !n.isRead).length,
      events: inbox.filter(n => n.category === 'events').length,
      payments: inbox.filter(n => n.category === 'payments').length,
      system: inbox.filter(n => n.category === 'system').length,
    };
  }, [inbox]);

  const categoryDetails = {
    events: { label: 'Events & Tickets', color: '#6C47FF', icon: Calendar },
    payments: { label: 'Payments & Billing', color: '#00C896', icon: CreditCard },
    system: { label: 'System Alerts', color: '#F59E0B', icon: Laptop },
  };

  // HTML email digest template
  const emailDigestHTML = useMemo(() => {
    const userName = user?.name || 'Developer';
    const eventRows = emailRecommendations.map(evt => `
      <tr style="border-bottom: 1px solid #2d2d2d;">
        <td style="padding: 16px 0; vertical-align: top;">
          <div style="font-weight: bold; font-size: 16px; color: #ffffff;">${evt.title}</div>
          <div style="font-size: 13px; color: #888888; margin-top: 4px;">${new Date(evt.date).toLocaleDateString()} • ${evt.location}</div>
          <div style="font-size: 12px; color: #a78bfa; margin-top: 4px; font-weight: bold;">🤖 ${evt.aiScore}% Match — ${evt.aiReason}</div>
        </td>
        <td style="padding: 16px 0; text-align: right; vertical-align: middle;">
          <a href="https://eventsphere.com/events/${evt.id}" style="background-color: #6C47FF; color: #ffffff; padding: 8px 16px; text-decoration: none; border-radius: 6px; font-size: 12px; font-weight: bold; display: inline-block;">Register</a>
        </td>
      </tr>
    `).join('');

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Your EventSphere Weekly Digest</title>
</head>
<body style="background-color: #050505; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 20px; color: #dddddd;">
  <table align="center" border="0" cellpadding="0" cellspacing="0" width="600" style="background-color: #0f0f0f; border: 1px solid #1a1a1a; border-radius: 12px; overflow: hidden; padding: 24px; border-spacing: 0;">
    <!-- Header -->
    <tr>
      <td colspan="2" style="border-bottom: 1px solid #1f1f1f; padding-bottom: 16px;">
        <div style="font-size: 20px; font-weight: 900; color: #ffffff; letter-spacing: 1px;">
          <span style="background: linear-gradient(135deg, #6C47FF, #00C896); -webkit-background-clip: text; -webkit-text-fill-color: transparent; color: #6C47FF;">EventSphere AI</span>
        </div>
        <div style="font-size: 12px; color: #666666; margin-top: 4px;">WEEKLY PERSONALIZED INSIGHTS</div>
      </td>
    </tr>
    <!-- Greeting -->
    <tr>
      <td colspan="2" style="padding: 24px 0 12px 0;">
        <h2 style="color: #ffffff; margin: 0; font-size: 20px;">Hey ${userName},</h2>
        <p style="color: #888888; font-size: 14px; line-height: 1.5; margin-top: 8px;">
          Here are your AI-recommended upcoming events for this week. Based on your preferences, these match your profile and career interests.
        </p>
      </td>
    </tr>
    <!-- Event List -->
    <tr>
      <td colspan="2">
        <table width="100%" style="border-collapse: collapse;">
          ${eventRows}
        </table>
      </td>
    </tr>
    <!-- Footer -->
    <tr>
      <td colspan="2" style="padding-top: 32px; font-size: 11px; color: #555555; text-align: center; border-top: 1px solid #1f1f1f;">
        You received this email because you opted into weekly digests. <br>
        EventSphere Inc. • 100 Pine Street, San Francisco, CA <br>
        <a href="#" style="color: #6C47FF; text-decoration: none;">Unsubscribe</a> | <a href="#" style="color: #6C47FF; text-decoration: none;">Preference Center Center</a>
      </td>
    </tr>
  </table>
</body>
</html>`;
  }, [emailRecommendations, user]);

  const copyHtmlSource = () => {
    navigator.clipboard.writeText(emailDigestHTML);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <div className="border-b border-white/10 bg-gradient-to-b from-[#6C47FF]/10 to-transparent">
        <div className="max-w-7xl mx-auto px-6 py-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/dashboard')} className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all mr-2">
              <ArrowLeft className="w-5 h-5 text-gray-400" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#6C47FF]" />
                <h1 className="text-2xl font-black text-white">Notification Center</h1>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">Manage alerts, push notifications, and weekly email digests.</p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button 
              onClick={markAllAsRead} 
              variant="outline" 
              className="border-white/10 hover:bg-white/5 text-xs text-gray-300 font-bold"
              disabled={counts.unreadAll === 0}
            >
              <CheckCheck className="w-3.5 h-3.5 mr-1" /> Mark All Read
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Category filter tabs & Notification inbox (8 cols on lg) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Categories Tab selector */}
          <div className="flex bg-white/5 p-1 border border-white/10 rounded-xl max-w-md">
            {[
              { id: 'all', label: 'All', badge: counts.unreadAll },
              { id: 'events', label: 'Events', badge: counts.events },
              { id: 'payments', label: 'Payments', badge: counts.payments },
              { id: 'system', label: 'System', badge: counts.system },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === tab.id 
                    ? 'bg-[#6C47FF] text-white shadow-lg shadow-[#6C47FF]/20'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.label}
                {tab.badge > 0 && (
                  <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-black ${activeTab === tab.id ? 'bg-white text-black' : 'bg-red-500 text-white'}`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Inbox List */}
          <div className="space-y-3">
            {filteredNotifications.length === 0 ? (
              <Card className="p-12 text-center border-dashed border-white/10 bg-transparent space-y-4">
                <div className="mx-auto w-12 h-12 bg-white/5 rounded-full flex items-center justify-center border border-white/5">
                  <Bell className="w-5 h-5 text-gray-500" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-400">All caught up!</h3>
                  <p className="text-xs text-gray-600 mt-1">No notifications matching this category.</p>
                </div>
              </Card>
            ) : (
              filteredNotifications.map(notif => {
                const det = categoryDetails[notif.category] || { color: '#71717a', icon: Bell };
                const Icon = det.icon;
                return (
                  <div 
                    key={notif.id}
                    className={`flex items-start gap-4 p-4 border rounded-xl transition-all bg-white/5 relative group ${
                      notif.isRead 
                        ? 'border-white/5 opacity-65' 
                        : 'border-[#6C47FF]/20 shadow-[0_0_15px_rgba(108,71,255,0.02)]'
                    }`}
                  >
                    {/* Category Icon */}
                    <div className="p-2 rounded-xl flex-shrink-0" style={{ backgroundColor: `${det.color}20` }}>
                      <Icon className="w-4 h-4" style={{ color: det.color }} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 pr-6">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm text-white leading-snug">{notif.title}</h4>
                        {!notif.isRead && (
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block animate-pulse" />
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-1 leading-relaxed">{notif.message}</p>
                      <span className="text-[10px] text-gray-600 mt-2 block font-mono">
                        {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(notif.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>

                    {/* Actions overlay */}
                    <div className="flex items-center gap-1.5">
                      {!notif.isRead && (
                        <button
                          onClick={() => markAsRead(notif.id)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-[#6C47FF]/20 text-gray-500 hover:text-white transition-colors"
                          title="Mark as read"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        onClick={() => dismissInboxNotification(notif.id)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/10 text-gray-500 hover:text-red-400 transition-colors"
                        title="Dismiss"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Side: Push Permission Controller & Weekly Email Digest Preview (5 cols on lg) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Push Permission Request Card */}
          <Card className="p-6 bg-gradient-to-br from-black to-[#0f0f0f] border-white/10 space-y-4">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#6C47FF]" /> Web Push Notifications
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Enable instant desktop/mobile push alerts for event schedule changes, price drops, and check-in success tokens.
            </p>

            <div className="flex items-center justify-between p-3 bg-white/5 border border-white/10 rounded-xl text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: pushPermission === 'granted' ? '#00C896' : pushPermission === 'denied' ? '#ef4444' : '#6b7280' }} />
                <span className="font-bold capitalize text-gray-300">Status: {pushPermission}</span>
              </div>
              {pushPermission !== 'granted' && (
                <Button 
                  onClick={requestPushPermission} 
                  className="bg-[#6C47FF] hover:bg-[#5835e5] px-3 py-1.5 text-[11px] font-black rounded-lg"
                >
                  Enable Permissions
                </Button>
              )}
            </div>

            {fcmToken && (
              <div className="p-3 bg-white/5 border border-white/5 rounded-xl font-mono text-[9px] text-gray-500 break-all space-y-1">
                <span className="font-bold text-[#00C896] block text-[10px]">🤖 FCM DEVICE REGISTRATION TOKEN:</span>
                {fcmToken}
              </div>
            )}
          </Card>

          {/* Email Digest Preview Container */}
          <Card className="p-6 bg-[#0f0f0f] border-white/10 space-y-4">
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#00C896]" /> Weekly Digest Preview
              </h3>
              <div className="flex gap-2">
                <button 
                  onClick={() => setShowHtmlSource(!showHtmlSource)}
                  className="text-[10px] font-bold text-gray-500 hover:text-white transition-colors"
                >
                  {showHtmlSource ? 'Show Frame' : 'Show HTML'}
                </button>
                <button 
                  onClick={copyHtmlSource}
                  className="text-xs text-[#00C896] hover:text-[#00b085] flex items-center gap-0.5 transition-colors font-bold"
                  title="Copy HTML to clipboard"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Clipboard className="w-3.5 h-3.5" />}
                  {copied ? 'Copied!' : 'Copy Code'}
                </button>
              </div>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed">
              This layout is dispatched weekly to attendees. It pulls your top-scoring AI matching events automatically.
            </p>

            {showHtmlSource ? (
              <textarea 
                readOnly 
                value={emailDigestHTML}
                className="w-full h-80 bg-black text-[10px] font-mono text-gray-400 border border-white/10 rounded-xl p-3 outline-none"
              />
            ) : (
              <div className="border border-white/10 rounded-xl overflow-hidden bg-white/5 h-80 relative">
                <iframe
                  title="Email Digest Preview"
                  srcDoc={emailDigestHTML}
                  className="w-full h-full border-none bg-black"
                />
              </div>
            )}
          </Card>
        </div>

      </div>
    </div>
  );
};
