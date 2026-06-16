'use client';

import { Component, ReactNode } from 'react';
import { ErrorState } from './ErrorState';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

// Wraps the chain-reading sections only. The rail and hero always render; if a
// data section throws, it swaps to a recoverable error card with a Retry.
export class DataErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  reset = () => this.setState({ hasError: false });

  render() {
    if (this.state.hasError) {
      return (
        <ErrorState
          message="A rendering fault interrupted this section. Retry to draw the chamber again."
          onRetry={this.reset}
        />
      );
    }
    return this.props.children;
  }
}
