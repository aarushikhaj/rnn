// Emails often arrive under a writer's name. This recognises the publication from the sender's name or address.
const PUBS = [
  { key: 'mb', name: 'Morning Brew', logo: 'icons/pubs/mb.svg', is: /^"?morning brew\b|[@.]morningbrew\.com\b/i },
  { key: 'ii', name: 'International Intrigue', logo: 'icons/pubs/ii.svg', is: /international intrigue|[@.]internationalintrigue\.io\b/i },
  { key: 'bbc', name: 'BBC News Briefing', logo: 'icons/pubs/bbc.svg', is: /^"?bbc\b|[@.]bbc\.(com|co\.uk)\b/i },
  { key: 'aj', name: 'Al Jazeera', logo: 'icons/pubs/aj.svg', is: /^"?al jazeera\b|[@.]aljazeera\.(com|net)\b/i },
  { key: 'td', name: 'The Dispatch', logo: 'icons/pubs/td.png', is: /^"?the dispatch\b|[@.]thedispatch\.com\b/i },
];
export const publication = from => PUBS.find(p => p.is.test(from)) || null;
export const logoOf = key => PUBS.find(p => p.key === key)?.logo || null;
