import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { education } from '../src/data/education.js';
import { contributions, featuredRepos, githubSnapshot } from '../src/data/github.js';
import { links, resume } from '../src/data/profile.js';
import { majorProjects, moreProjects, projectFilters } from '../src/data/projects.js';
import { skillGroups, skillLevels } from '../src/data/skills.js';
import { isThere, pathOf } from './helpers.js';

const list = (dir) => readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? list(join(dir, name)) : [join(dir, name)]));
const sources = [...list(pathOf('src')), ...list(pathOf('public')), pathOf('index.html'), pathOf('README.md')].filter((file) => /\.(jsx?|css|html|xml|txt|md|webmanifest)$/.test(file));
const text = Object.fromEntries(sources.map((file) => [file, readFileSync(file, 'utf8')]));

test('links are the ones Biswa gave', () => {
  assert.deepEqual(links, {
    github: 'https://github.com/biswaranjanmohapatra',
    linkedin: 'https://www.linkedin.com/in/biswa-ranjan-mohapatra-726417382/',
    leetcode: 'https://leetcode.com/u/biswa_ranjan_mohapatra_10/',
    codeforces: 'https://codeforces.com/profile/Biswa_Ranjan',
    codechef: 'https://www.codechef.com/users/biswa_ranjan_7',
    repository: 'https://github.com/biswaranjanmohapatra/profilo',
  });
  assert.deepEqual(
    majorProjects.map((project) => project.live),
    ['https://dailytaskmangers.vercel.app/', 'https://unc-itm.vercel.app/'],
  );
});

test('every project picture exists and has a text alternative', () => {
  const pictures = [...majorProjects.flatMap((p) => [p.devices, ...p.screens, ...p.phone, ...p.gallery.wide, ...p.gallery.phone]), ...moreProjects.map((p) => p.image).filter(Boolean)];
  for (const { src, alt } of pictures) {
    assert.ok(isThere(src), src);
    assert.ok(alt.length > 12, `${src} needs a real text alternative`);
  }
});

test('project filters match the projects', () => {
  for (const { name, tags } of moreProjects) for (const tag of tags) assert.ok(projectFilters.includes(tag), `${name}: no filter for ${tag}`);
  for (const filter of projectFilters.slice(1)) assert.ok(moreProjects.some((p) => p.tags.includes(filter)), `${filter} finds nothing`);
});

test('every skill has a level and says where it was used', () => {
  for (const { name, level, where } of skillGroups.flatMap((g) => g.skills)) {
    assert.ok(level in skillLevels, name);
    assert.ok(where, name);
  }
});

test('GitHub figures add up', () => {
  const { from, to, total, counts } = contributions;
  assert.equal(counts.reduce((sum, n) => sum + n, 0), total);
  assert.equal((Date.parse(to) - Date.parse(from)) / 864e5 + 1, counts.length);
  assert.equal(new Date(from).getUTCDay(), 0, 'the calendar has to start on a Sunday');
  assert.ok(githubSnapshot.languages.reduce((sum, l) => sum + l.repos, 0) <= githubSnapshot.publicRepos);
  assert.equal(new Set(featuredRepos.map((r) => r.name)).size, featuredRepos.length);
});

test('education is in order', () => {
  for (const { start, end } of education) assert.ok(start < end);
});

test('the site has no leftovers and no private data', () => {
  for (const [file, content] of Object.entries(text)) {
    assert.doesNotMatch(content, /[Ll]orem ipsum|\bTODO\b|\bFIXME\b/, file);
    // an Indian mobile number, with or without +91, spaces and dashes
    assert.doesNotMatch(content, /(?<![\d.-])(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?![\d.])/, `${file} seems to contain a phone number`);
    assert.doesNotMatch(content, /gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w+|sk-[A-Za-z0-9]{20,}|AIza[\w-]{30,}|eyJ[\w-]{20,}\.[\w-]{20,}|postgres(?:ql)?:\/\/\S+:\S+@/, `${file} seems to contain a key`);
  }
});

test('one project has one name', () => {
  for (const [file, content] of Object.entries(text)) {
    if (file.endsWith('projects.js')) continue; // the subtitle is defined there
    assert.doesNotMatch(content, /(?<!SDE Prep OS — )Daily Task Manager/, `${file} calls SDE Prep OS by its subtitle`);
  }
});

test('the pictures below a project are not the ones on its devices', () => {
  for (const { name, screens, phone, gallery } of majorProjects) {
    const onDevices = [...screens, ...phone].map((shot) => shot.src);
    for (const { src } of [...gallery.wide, ...gallery.phone]) assert.ok(!onDevices.includes(src), `${name} shows ${src} twice`);
  }
});

test('both case studies are complete, with planned work apart from finished work', () => {
  for (const project of majorProjects) {
    for (const field of ['overview', 'problem', 'users', 'solution', 'contribution']) assert.ok(project[field]?.length, `${project.name}: ${field}`);
    for (const field of ['features', 'workflow', 'architecture', 'challenges']) assert.ok(project[field].length > 1, `${project.name}: ${field}`);
  }
  const { features, planned } = majorProjects[0];
  assert.ok(features.includes('Local on-device reminders'));
  assert.ok(!/push/i.test(features.join()));
  assert.match(planned, /push notifications/i);
});

test('the résumé file is there and is a PDF', () => {
  assert.equal(readFileSync(pathOf(`public${resume.url}`)).subarray(0, 5).toString(), '%PDF-');
});
