import { splitTags } from './tag-input';

describe('splitTags', () => {
  it('splits on commas, semicolons, tabs and new lines', () => {
    expect(
      splitTags('ana@acme.io, li@acme.io;sam@acme.io\nkim@acme.io\tjo'),
    ).toEqual([
      'ana@acme.io',
      'li@acme.io',
      'sam@acme.io',
      'kim@acme.io',
      'jo',
    ]);
  });

  it('drops spaces around tags and skips empty ones', () => {
    expect(splitTags('  design ,, ,angular  ')).toEqual(['design', 'angular']);
    expect(splitTags('')).toEqual([]);
  });

  it('keeps spaces inside a tag', () => {
    expect(splitTags('good first issue, help wanted')).toEqual([
      'good first issue',
      'help wanted',
    ]);
  });
});
