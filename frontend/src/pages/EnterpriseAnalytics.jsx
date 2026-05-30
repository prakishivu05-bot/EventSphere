import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { SEO } from '../components/seo/SEO';
import axiosInstance from '../api/axiosInstance';
import { formatCurrency, formatNumber } from '../utils/locale';
import { BarChart3, Download, Globe2, RefreshCw, TrendingUp, Users } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Funnel,
  FunnelChart,
  LabelList,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

const fallback = {
  summary: { revenue: 142500, ticketSales: 2400, registrationGrowth: 18.2, attendanceGrowth: 12.6 },
  trends: [
    { label: 'Jan', revenue: 12000, tickets: 180, registrations: 220, attendance: 150 },
    { label: 'Feb', revenue: 18000, tickets: 250, registrations: 310, attendance: 220 },
    { label: 'Mar', revenue: 26000, tickets: 340, registrations: 420, attendance: 330 },
    { label: 'Apr', revenue: 32000, tickets: 410, registrations: 530, attendance: 420 }
  ],
  funnel: [
    { name: 'Views', value: 12000, fill: '#06b6d4' },
    { name: 'Clicks', value: 7200, fill: '#3b82f6' },
    { name: 'Registrations', value: 3200, fill: '#8b5cf6' },
    { name: 'Check-ins', value: 1842, fill: '#10b981' }
  ],
  geography: {
    cities: [{ name: 'Mumbai', value: 420 }, { name: 'Paris', value: 220 }, { name: 'Madrid', value: 190 }],
    countries: [{ name: 'India', value: 620 }, { name: 'United States', value: 510 }, { name: 'France', value: 260 }]
  },
  retention: [
    { label: 'New', attendees: 820 },
    { label: 'Returning', attendees: 410 },
    { label: 'Repeat registrations', attendees: 280 }
  ]
};

export const EnterpriseAnalytics = () => {
  const { t } = useTranslation();
  const [data, setData] = useState(fallback);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get('/analytics/organizer');
      if (response.data?.data) setData(response.data.data);
    } catch (error) {
      console.warn('Analytics endpoint fallback active', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const download = async (type) => {
    const response = await axiosInstance.get(`/analytics/export/${type}`, { responseType: 'blob' });
    const blob = new Blob([response.data], { type: type === 'pdf' ? 'application/pdf' : 'text/csv' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `eventsphere-analytics.${type === 'excel' ? 'xlsx' : type}`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const kpis = [
    { label: t('analytics.revenue'), value: formatCurrency(data.summary.revenue), icon: TrendingUp },
    { label: t('analytics.ticketSales'), value: formatNumber(data.summary.ticketSales), icon: BarChart3 },
    { label: t('analytics.registrationGrowth'), value: `${formatNumber(data.summary.registrationGrowth)}%`, icon: Users },
    { label: t('analytics.attendanceGrowth'), value: `${formatNumber(data.summary.attendanceGrowth)}%`, icon: Globe2 }
  ];

  return (
    <PageWrapper className="space-y-6 pb-16">
      <SEO
        title={`${t('analytics.title')} | EventSphere AI`}
        description={t('analytics.subtitle')}
        jsonLd={{ '@context': 'https://schema.org', '@type': 'Dataset', name: 'EventSphere organizer analytics' }}
      />

      <section className="flex flex-col gap-4 rounded-xl border border-card-border bg-zinc-950/40 p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-black text-white md:text-3xl">{t('analytics.title')}</h1>
          <p className="mt-2 max-w-3xl text-sm text-brand-muted">{t('analytics.subtitle')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={load} variant="secondary" size="sm" iconLeft={<RefreshCw className={loading ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />}>{t('analytics.sync')}</Button>
          <Button onClick={() => download('csv')} size="sm" iconLeft={<Download className="h-4 w-4" />}>{t('analytics.exportCsv')}</Button>
          <Button onClick={() => download('excel')} size="sm" variant="outline">{t('analytics.exportExcel')}</Button>
          <Button onClick={() => download('pdf')} size="sm" variant="outline">{t('analytics.exportPdf')}</Button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label={t('dashboard.overview')}>
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-muted">{item.label}</span>
                <Icon className="h-5 w-5 text-brand-cyan" />
              </div>
              <strong className="mt-3 block text-2xl text-white">{item.value}</strong>
            </Card>
          );
        })}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t('analytics.revenue')}</CardTitle>
            <CardDescription>{t('analytics.ticketSales')}</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer>
              <AreaChart data={data.trends}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.08)" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area dataKey="revenue" name={t('analytics.revenue')} stroke="#06b6d4" fill="#06b6d430" />
                <Area dataKey="registrations" name={t('analytics.registrationGrowth')} stroke="#8b5cf6" fill="#8b5cf630" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('analytics.funnel')}</CardTitle>
            <CardDescription>{`${t('analytics.views')} -> ${t('analytics.clicks')} -> ${t('events.register')} -> ${t('analytics.checkIns')}`}</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer>
              <FunnelChart>
                <Tooltip />
                <Funnel dataKey="value" data={data.funnel} isAnimationActive>
                  <LabelList position="right" fill="#fff" stroke="none" dataKey="name" />
                </Funnel>
              </FunnelChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>{t('analytics.cityAnalysis')}</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer>
              <BarChart data={data.geography.cities}>
                <XAxis dataKey="name" /><YAxis /><Tooltip />
                <Bar dataKey="value" fill="#06b6d4" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>{t('analytics.countryAnalysis')}</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={data.geography.countries} dataKey="value" nameKey="name" label>
                  {data.geography.countries.map((entry, index) => <Cell key={entry.name} fill={['#06b6d4', '#8b5cf6', '#10b981'][index % 3]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>{t('analytics.retention')}</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer>
              <BarChart data={data.retention}>
                <XAxis dataKey="label" /><YAxis /><Tooltip />
                <Bar dataKey="attendees" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </section>
    </PageWrapper>
  );
};
