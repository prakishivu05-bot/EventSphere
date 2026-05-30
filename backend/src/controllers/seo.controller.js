import { Event, User } from '../models/index.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';

const siteUrl = () => process.env.CLIENT_URL || 'https://eventsphere.example.com';

export const getSeoMetadata = asyncHandler(async (req, res) => {
  const { type, id } = req.params;
  let payload = {
    title: 'EventSphere AI | Enterprise event platform',
    description: 'Discover, manage, analyze, and moderate events with EventSphere AI.',
    canonical: `${siteUrl()}/`,
    jsonLd: { '@context': 'https://schema.org', '@type': 'WebSite', name: 'EventSphere AI', url: siteUrl() },
  };

  if (type === 'event' && id) {
    const event = await Event.findByPk(id, { include: [{ model: User, as: 'organizer', attributes: ['name'] }] });
    if (event) {
      payload = {
        title: `${event.title} | EventSphere AI`,
        description: event.description || `Register for ${event.title} on EventSphere AI.`,
        canonical: `${siteUrl()}/events/${event.id}`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Event',
          name: event.title,
          description: event.description,
          startDate: event.date,
          organizer: { '@type': 'Organization', name: event.organizer?.name || 'EventSphere organizer' },
          offers: { '@type': 'Offer', price: event.ticketPrice, priceCurrency: 'USD' },
        },
      };
    }
  }

  if (type === 'organizer' && id) {
    const organizer = await User.findByPk(id);
    if (organizer) {
      payload = {
        title: `${organizer.name} | EventSphere organizer`,
        description: organizer.bio || `Events by ${organizer.name} on EventSphere AI.`,
        canonical: `${siteUrl()}/organizer/${organizer.id}`,
        jsonLd: { '@context': 'https://schema.org', '@type': 'Organization', name: organizer.name, url: `${siteUrl()}/organizer/${organizer.id}` },
      };
    }
  }

  return ApiResponse.success(res, 'SEO metadata generated.', payload);
});

export const getDynamicSitemap = asyncHandler(async (req, res) => {
  const events = await Event.findAll({ attributes: ['id', 'updatedAt'] });
  const urls = [
    `${siteUrl()}/`,
    `${siteUrl()}/events`,
    `${siteUrl()}/search`,
    ...events.map((event) => `${siteUrl()}/events/${event.id}`),
  ];
  res.type('application/xml');
  return res.send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((url) => `<url><loc>${url}</loc></url>`).join('')}</urlset>`);
});
