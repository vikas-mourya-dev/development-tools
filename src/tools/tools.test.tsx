import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { BarcodeTool } from './BarcodeTool';
import { Base64Tool } from './Base64Tool';
import { DiffTool } from './DiffTool';
import { HashTool } from './HashTool';
import { HttpStatusTool } from './HttpStatusTool';
import { PasswordTool } from './PasswordTool';
import { PercentageTool } from './PercentageTool';
import { UUIDTool } from './UUIDTool';

const open = (Component: React.ComponentType) =>
  render(<RouterProvider router={createMemoryRouter([{ path: '/', element: <Component /> }])} />);
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label, { selector: 'input, textarea' }), { target: { value } });
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

test('Base64 encodes, swaps, decodes and reports bad input', () => {
  open(Base64Tool);
  type('Plain text', 'héllo ✓');
  fireEvent.click(screen.getAllByRole('button', { name: 'Encode' }).pop()!);
  expect(screen.getByText('aMOpbGxvIOKckw==')).toBeInTheDocument();
  click('Swap');
  const decode = screen.getAllByRole('button', { name: 'Decode' });
  fireEvent.click(decode[decode.length - 1]);
  expect(screen.getByText('héllo ✓')).toBeInTheDocument();
  type('Base64 string', '%%%');
  fireEvent.click(decode[decode.length - 1]);
  expect(screen.getByRole('alert')).toHaveTextContent('Invalid Base64 string');
});

test('Hash gives the known digests of "hello"', () => {
  open(HashTool);
  type('Text to hash', 'hello');
  expect(screen.getByText('5d41402abc4b2a76b9719d911017c592')).toBeInTheDocument();
  expect(screen.getByText('aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d')).toBeInTheDocument();
  expect(screen.getByText('2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824')).toBeInTheDocument();
  expect(screen.getByText(/^9b71d224bd62f378/)).toBeInTheDocument();
});

test('UUID generates the requested number of unique v4 ids', () => {
  open(UUIDTool);
  type('How many', '12');
  click('Generate 12 UUIDs');
  const ids = Array.from(document.querySelectorAll('ol code')).map(el => el.textContent!);
  expect(new Set(ids).size).toBe(12);
  ids.forEach(id => expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/));
});

test('Password follows the length and character rules', () => {
  open(PasswordTool);
  fireEvent.change(screen.getByRole('slider'), { target: { value: '40' } });
  ['uppercase', 'lowercase'].forEach(name => fireEvent.click(screen.getByRole('switch', { name: new RegExp(name, 'i') })));
  click('Generate password');
  expect(screen.getByText(/^[0-9]{40}$/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('switch', { name: /numbers/i }));
  expect(screen.getByRole('button', { name: 'Generate password' })).toBeDisabled();
});

test('Diff counts changes and recognises identical text', () => {
  open(DiffTool);
  type('Original text', 'a\nb\nc\n');
  type('Modified text', 'a\nx\nc\nd\n');
  click('Compare');
  expect(screen.getByText('+2 added')).toBeInTheDocument();
  expect(screen.getByText('-1 removed')).toBeInTheDocument();
  type('Modified text', 'a\nb\nc\n');
  click('Compare');
  expect(screen.getByText('No differences found')).toBeInTheDocument();
});

test('HTTP status finds a code and shows its details', () => {
  open(HttpStatusTool);
  type('Search', '418');
  click(/418/);
  expect(screen.getByText(/refuses the attempt to brew coffee/)).toBeInTheDocument();
});

test('Barcode recovers after invalid input', () => {
  open(BarcodeTool);
  type('Text or numbers', 'é');
  expect(screen.getByRole('alert')).toBeInTheDocument();
  type('Text or numbers', 'ABC-123');
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(document.querySelectorAll('svg[role="img"] rect').length).toBeGreaterThan(10);
});

test('Percentage shows live results, formulas, errors and resets', () => {
  open(PercentageTool);
  const fill = (panel: string, values: Record<string, string>) => {
    const region = within(screen.getByRole('region', { name: panel }));
    Object.entries(values).forEach(([label, value]) => fireEvent.change(region.getByLabelText(label), { target: { value } }));
    return screen.getByRole('region', { name: panel });
  };

  expect(fill('Percent of a number', { Percentage: '15', Number: '200' })).toHaveTextContent('15 / 100 × 200 = 30');
  expect(fill('Percentage change', { 'Starting value': '100', 'New value': '80' })).toHaveTextContent('20% decrease');
  expect(fill('Percentage change', { 'Starting value': '0' })).toHaveTextContent("The starting value can't be 0");
  expect(fill('Add or subtract a percent', { Number: '12345.6', Percentage: '10' })).toHaveTextContent('13,580.16 1,234.56 added');
  expect(fill('What percent', { Part: '1', Whole: '3' })).toHaveTextContent('1 / 3 × 100 ≈ 33.33');

  fireEvent.change(screen.getByLabelText('Decimal places'), { target: { value: '4' } });
  expect(screen.getByRole('region', { name: 'What percent' })).toHaveTextContent('33.3333%');

  click('Reset');
  screen.getAllByRole('textbox').forEach(input => expect(input).toHaveValue(''));
  expect(document.body).not.toHaveTextContent(/NaN|Infinity/);
});
