import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { AsciiTool } from './AsciiTool';
import { JsonTool } from './JsonTool';
import { TextCounterTool } from './TextCounterTool';
import { TimestampTool } from './TimestampTool';

const open = (Component: React.ComponentType) =>
  render(<RouterProvider router={createMemoryRouter([{ path: '/', element: <Component /> }])} />);
const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label, { selector: 'input, textarea' }), { target: { value } });
const panel = (name: string) => screen.getByRole('region', { name });

test('Text Counter counts live and warns past the limit', () => {
  open(TextCounterTool);
  type('Text', 'one two three');
  expect(panel('Counts')).toHaveTextContent(/13\s*Characters|Characters\s*13/);
  type('Character limit (optional)', '20');
  expect(screen.getByText('7 left of 20')).toBeInTheDocument();
  type('Character limit (optional)', '10');
  expect(screen.getByText('3 over the limit')).toBeInTheDocument();
});

test('ASCII links the character, the code and the table', () => {
  open(AsciiTool);
  type('Character', 'z');
  expect(screen.getByLabelText('Code', { selector: 'input' })).toHaveValue('122');
  type('Code', '0x26');
  expect(screen.getByLabelText('Character', { selector: 'input' })).toHaveValue('&');
  expect(panel('Codes')).toHaveTextContent('&amp;');
  type('Character', 'Hi');
  expect(panel('Codes')).toHaveTextContent('72 105');
  type('Code', 'zz');
  expect(screen.getByRole('alert')).toBeInTheDocument();

  type('Search the table', 'line feed');
  fireEvent.click(screen.getByRole('button', { name: 'Show codes for Line feed' }));
  expect(panel('Codes')).toHaveTextContent('LF');
});

test('JSON formats, minifies and points to errors', () => {
  open(JsonTool);
  type('JSON', '{"id":12345678901234567890,"ok":true}');
  expect(panel('Formatted').querySelector('pre')!.textContent).toBe('{\n  "id": 12345678901234567890,\n  "ok": true\n}');
  fireEvent.click(screen.getByRole('button', { name: 'Minify' }));
  expect(panel('Minified').querySelector('pre')!.textContent).toBe('{"id":12345678901234567890,"ok":true}');

  type('JSON', '{\n  "a": 1,\n}');
  expect(screen.getByRole('alert')).toHaveTextContent('Line 2, column 9: Remove this trailing comma');
  fireEvent.click(screen.getByRole('button', { name: 'Go to line 2' }));
  expect((document.activeElement as HTMLTextAreaElement).selectionStart).toBe(10);
});

test('Timestamp converts both ways', () => {
  open(TimestampTool);
  type('Unix timestamp', '1767225600000');
  const result = within(panel('Result'));
  expect(result.getByText('2026-01-01T00:00:00.000Z')).toBeInTheDocument();
  expect(result.getByText('1767225600')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'UTC' }));
  expect(screen.getByLabelText('Date and time')).toHaveValue('2026-01-01T00:00');
  type('Date and time', '2000-01-01T00:00:00');
  expect(screen.getByLabelText('Unix timestamp')).toHaveValue('946684800');
  type('Unix timestamp', 'abc');
  expect(screen.getByRole('alert')).toBeInTheDocument();
});
