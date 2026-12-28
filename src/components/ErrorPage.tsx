import React from 'react';
import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { RootLayout } from './RootLayout';

export function ErrorPage() {
  const error = useRouteError();
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <RootLayout>
      <div className="state-message py-16">
        <h1 className="font-display text-2xl font-bold text-ink">
          {notFound ? 'There is no tool at this address' : 'This tool did not load'}
        </h1>
        <p>{notFound ? 'Check the link, or pick a tool from the home page.' : 'Reload the page. If you are offline, reconnect first.'}</p>
        <Link to="/" className="btn btn--primary mt-3">See all tools</Link>
      </div>
    </RootLayout>
  );
}
