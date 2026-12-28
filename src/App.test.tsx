import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';
import { tools } from './data/tools';

const tiles = () => within(document.querySelector<HTMLElement>('.bento')!).queryAllByRole('listitem');

test('home lists every tool, filters by category and recovers from an empty search', () => {
  render(<App />);
  expect(tiles()).toHaveLength(tools.length);
  tools.forEach(t => expect(screen.getByRole('link', { name: t.name })).toHaveAttribute('href', t.path));

  fireEvent.click(screen.getByRole('button', { name: /^Security/ }));
  expect(tiles()).toHaveLength(2);

  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzz' } });
  expect(tiles()).toHaveLength(0);
  fireEvent.click(screen.getByRole('button', { name: /^Show all/ }));
  expect(tiles()).toHaveLength(tools.length);
});

test('favoriting a tool saves it on this device', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Favorite UUID Generator' }));
  expect(JSON.parse(localStorage.getItem('devtoolbox:tools')!).favorites).toEqual(['uuid']);
  expect(screen.getByRole('navigation', { name: 'Favorites' })).toHaveTextContent('UUID');
});
