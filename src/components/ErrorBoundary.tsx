// src/components/ErrorBoundary.tsx
import React, { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    this.props.onError?.(error, errorInfo);
    this.setState({ errorInfo });
  }

  retry = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            padding: "40px 20px",
            textAlign: "center",
            maxWidth: "600px",
            margin: "0 auto",
            border: "2px solid #dc3545",
            borderRadius: "12px",
            background: "#fdf2f2",
          }}
        >
          <h2 style={{ color: "#dc3545", marginBottom: "16px" }}>
            😵 Something went wrong
          </h2>
          <p
            style={{ color: "#721c24", marginBottom: "24px", fontSize: "16px" }}
          >
            {this.state.error?.message || "An unexpected error occurred"}
          </p>
          <div
            style={{
              display: "flex",
              gap: "12px",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <button onClick={this.retry} style={buttonStyle(true)}>
              🔄 Retry
            </button>
            <button
              onClick={() => window.location.reload()}
              style={buttonStyle(false)}
            >
              🔄 Reload Page
            </button>
          </div>
          {process.env.NODE_ENV === "development" && (
            <details style={{ marginTop: "24px", textAlign: "left" }}>
              <summary style={{ cursor: "pointer", color: "#666" }}>
                Debug Info
              </summary>
              <pre
                style={{
                  background: "#f8f9fa",
                  padding: "12px",
                  borderRadius: "6px",
                  fontSize: "12px",
                  overflow: "auto",
                }}
              >
                {this.state.error?.stack}
              </pre>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

const buttonStyle = (primary: boolean) => ({
  padding: "12px 24px",
  border: "none",
  borderRadius: "8px",
  fontSize: "16px",
  fontWeight: "600",
  cursor: "pointer",
  background: primary ? "#007bff" : "#6c757d",
  color: "white",
  transition: "all 0.2s",
});
