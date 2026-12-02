import React from "react";

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Application render error:", error, errorInfo);
  }

  render() {
    if (this.state.error) {
      const message =
        this.state.error instanceof Error
          ? this.state.error.message
          : String(this.state.error);

      return (
        <div
          style={{
            padding: 24,
            maxWidth: 720,
            margin: "32px auto",
            fontFamily: "system-ui, -apple-system, sans-serif",
            color: "#1e293b",
            backgroundColor: "#fff5f5",
            border: "1px solid #df2727",
            borderRadius: 8,
          }}
          role="alert"
        >
          <h2 style={{ margin: "0 0 8px", color: "#df2727", fontSize: 18 }}>
            Ошибка запуска интерфейса
          </h2>
          <p style={{ margin: "0 0 12px", fontSize: 14 }}>{message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              padding: "8px 14px",
              borderRadius: 6,
              border: "1px solid #cbd5e1",
              backgroundColor: "#ffffff",
              cursor: "pointer",
            }}
          >
            Перезагрузить страницу
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
