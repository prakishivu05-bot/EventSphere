import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { SEO } from '../components/seo/SEO';
import axiosInstance from '../api/axiosInstance';
import { formatDate, formatNumber } from '../utils/locale';
import { Activity, AlertTriangle, ShieldCheck, UserCog } from 'lucide-react';

export const ModerationCenter = () => {
  const { t } = useTranslation();
  const [data, setData] = useState({ queue: [], auditLogs: [], users: [], health: {} });
  const [reason, setReason] = useState('Policy review');

  const load = async () => {
    const response = await axiosInstance.get('/moderation/dashboard');
    setData(response.data.data);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const act = async (contentId, action) => {
    await axiosInstance.post(`/moderation/flagged/${contentId}/actions`, { action, reason });
    await load();
  };

  const updateUser = async (userId, action) => {
    await axiosInstance.post(`/moderation/users/${userId}/actions`, { action, reason });
    await load();
  };

  return (
    <PageWrapper className="space-y-6 pb-16">
      <SEO title={`${t('moderation.title')} | EventSphere AI`} description={t('moderation.subtitle')} />
      <section className="rounded-xl border border-card-border bg-zinc-950/40 p-6">
        <h1 className="text-2xl font-black text-white md:text-3xl">{t('moderation.title')}</h1>
        <p className="mt-2 max-w-3xl text-sm text-brand-muted">{t('moderation.subtitle')}</p>
        <label className="mt-4 block max-w-md text-xs font-bold uppercase tracking-wider text-brand-muted">
          {t('moderation.reason')}
          <input value={reason} onChange={(event) => setReason(event.target.value)} className="mt-2 w-full rounded-lg border border-card-border bg-black/40 px-3 py-2 text-sm text-white" />
        </label>
      </section>

      <section className="grid gap-4 md:grid-cols-4" aria-label={t('moderation.platformHealth')}>
        {[
          [t('moderation.apiStatus'), data.health.apiStatus || 'healthy', ShieldCheck],
          [t('moderation.databaseStatus'), data.health.databaseStatus || 'healthy', Activity],
          [t('dashboard.activeUsers'), formatNumber(data.health.activeUsers || 0), UserCog],
          [t('moderation.errorRate'), `${formatNumber(data.health.errorRate || 0)}%`, AlertTriangle]
        ].map(([label, value, Icon]) => (
          <Card key={label} className="p-4">
            <Icon className="h-5 w-5 text-brand-cyan" />
            <span className="mt-3 block text-xs font-bold uppercase text-brand-muted">{label}</span>
            <strong className="text-xl text-white">{value}</strong>
          </Card>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>{t('moderation.queue')}</CardTitle></CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-sm" aria-label={t('moderation.queue')}>
              <thead className="text-xs uppercase text-brand-muted"><tr><th>Type</th><th>Content</th><th>{t('moderation.reason')}</th><th>{t('moderation.action')}</th></tr></thead>
              <tbody>
                {data.queue.map((item) => (
                  <tr key={item.id} className="border-t border-card-border">
                    <td className="py-3 text-white">{item.type}</td>
                    <td className="max-w-xs py-3 text-brand-muted">{item.title}</td>
                    <td className="py-3 text-brand-muted">{item.reason}</td>
                    <td className="flex flex-wrap gap-2 py-3">
                      {['approve', 'reject', 'escalate', 'remove'].map((action) => (
                        <Button key={action} size="sm" variant="outline" onClick={() => act(item.id, action)}>{t(`common.${action}`)}</Button>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>{t('moderation.userManagement')}</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {data.users.map((user) => (
              <div key={user.id} className="flex flex-col gap-3 rounded-lg border border-card-border bg-black/20 p-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <strong className="text-white">{user.name}</strong>
                  <p className="text-xs text-brand-muted">{user.email} · {user.role}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {['suspend', 'ban', 'restore'].map((action) => (
                    <Button key={action} size="sm" variant="outline" onClick={() => updateUser(user.id, action)}>{t(`moderation.${action}`)}</Button>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader><CardTitle>{t('moderation.auditLogs')}</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-sm" aria-label={t('moderation.auditLogs')}>
            <thead className="text-xs uppercase text-brand-muted"><tr><th>{t('moderation.admin')}</th><th>{t('moderation.action')}</th><th>{t('moderation.reason')}</th><th>{t('moderation.timestamp')}</th></tr></thead>
            <tbody>
              {data.auditLogs.map((log) => (
                <tr key={log.id} className="border-t border-card-border">
                  <td className="py-3 text-white">{log.admin}</td>
                  <td className="py-3 text-brand-muted">{log.action}</td>
                  <td className="py-3 text-brand-muted">{log.reason}</td>
                  <td className="py-3 text-brand-muted">{formatDate(log.timestamp, { dateStyle: 'medium', timeStyle: 'short' })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </PageWrapper>
  );
};
