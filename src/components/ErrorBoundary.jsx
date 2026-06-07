import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{
          height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexDirection: 'column', gap: 16, padding: 40,
          background: 'var(--bg-base)', color: 'var(--text-primary)',
          fontFamily: 'Space Grotesk, sans-serif', textAlign: 'center',
        }}>
          <div style={{ fontSize: 40 }}>⚡</div>
          <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0 }}>Something went wrong</h2>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', maxWidth: 400, lineHeight: 1.5 }}>
            {this.state.error.message}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="btn btn-primary"
            style={{ marginTop: 8 }}
          >
            Reload App
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
