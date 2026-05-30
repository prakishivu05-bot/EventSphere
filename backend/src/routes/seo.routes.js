import express from 'express';
import { getDynamicSitemap, getSeoMetadata } from '../controllers/seo.controller.js';

const router = express.Router();

router.get('/metadata/:type/:id?', getSeoMetadata);
router.get('/sitemap.xml', getDynamicSitemap);

export default router;
