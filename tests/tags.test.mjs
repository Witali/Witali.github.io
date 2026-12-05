import test from 'node:test';
import assert from 'node:assert/strict';
import { commonTopics } from '../scripts/tags.mjs';

test('counts a topic once per post and groups only explicit aliases', () => {
  const posts = [
    { id: 'new', tags: ['Expedition33-JS', 'Expedition 33', 'Z80', 'Z80', 'Single'], text: 'Unlisted project' },
    { id: 'old', tags: ['Z80', 'Intel 8080', 'AVR', 'Other'] },
    { id: 'oldest', tags: ['Игры', 'Other'] },
  ];
  const topics = commonTopics(posts);
  assert.deepEqual(topics.map(topic => [topic.label, topic.posts.length]), [
    ['Z80', 2], ['Intel 8080', 1], ['AVR', 1], ['Expedition 33', 1], ['Игры', 1], ['Other', 2],
  ]);
  assert.deepEqual(topics[0].posts.map(post => post.id), ['new', 'old']);
  assert.deepEqual(commonTopics([]), []);
});
