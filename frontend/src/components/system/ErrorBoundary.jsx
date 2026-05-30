import React from 'react';
import { Link } from 'react-router-dom';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('EventSphere render failure', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
          <section role="alert" className="max-w-lg rounded-xl border border-card-border bg-card p-6 text-center">
            <h1 className="text-2xl font-black text-white">Something went wrong</h1>
            <p className="mt-2 text-sm text-brand-muted">EventSphere could not render this page.</p>
            <Link className="mt-5 inline-flex rounded-lg bg-brand-cyan px-4 py-2 text-sm font-bold text-black" to="/">
              Go home
            </Link>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
