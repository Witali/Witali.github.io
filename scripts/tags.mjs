// Topic labels group only explicit metadata aliases, never words from post prose.
const aliases = new Map([['Expedition33-JS', 'Expedition 33']]);
const featured = ['Z80', 'Intel 8080', 'AVR', 'Expedition 33', 'Игры'];
const topicLabel = (tag) => aliases.get(tag) ?? tag;

export function commonTopics(posts) {
  const groups = new Map();
  for (const post of posts) {
    for (const label of new Set(post.tags.map(topicLabel))) {
      if (!groups.has(label)) groups.set(label, []);
      groups.get(label).push(post);
    }
  }
  const rank = (label) => featured.includes(label) ? featured.indexOf(label) : featured.length;
  return [...groups].filter(([label, matches]) => matches.length >= 2 || featured.includes(label))
    .sort(([a, aPosts], [b, bPosts]) => rank(a) - rank(b) || bPosts.length - aPosts.length || a.localeCompare(b, 'ru'))
    .map(([label, matches], index) => ({ label, posts: matches, id: String(index + 1) }));
}
