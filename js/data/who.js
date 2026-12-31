import { getJson, plain, step } from './util.js';
import { locate } from './countries.js';

export default {
  name: 'WHO DON', category: 'geo', every: 60,
  async load() {
    const { value } = await getJson('https://www.who.int/api/news/diseaseoutbreaknews?$orderby=PublicationDate%20desc&$top=20');
    return value.map(n => ({
      id: 'who:' + n.Id, type: 'Global Health Threat', title: n.OverrideTitle && n.UseOverrideTitle ? n.OverrideTitle : n.Title,
      ...locate(n.Title), time: Date.parse(n.PublicationDate), severity: null, rule: 'WHO gives no severity level',
      description: plain(n.Summary || n.Overview).slice(0, 700), history: [step(Date.parse(n.PublicationDate), 'Published by WHO')],
      url: 'https://www.who.int/emergencies/disease-outbreak-news/item' + n.ItemDefaultUrl,
    }));
  },
};
