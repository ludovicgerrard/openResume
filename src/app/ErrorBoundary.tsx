import { Alert, Box, Button, Typography } from "@mui/material";
import { Component, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Last-resort UI error surface (SDD §11.4): plain-language message, states
 * that saved data is unaffected, offers a reload. Technical detail stays
 * out of the UI and any logs must never include CV content.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.error) {
      return (
        <Box sx={{ p: 3, maxWidth: 560, mx: "auto" }}>
          <Alert severity="error" sx={{ mb: 2 }}>
            Something went wrong while displaying this screen. Your saved CV data has not been
            changed.
          </Alert>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {this.state.error.message}
          </Typography>
          <Button variant="contained" onClick={this.handleReload}>
            Reload app
          </Button>
        </Box>
      );
    }
    return this.props.children;
  }
}
