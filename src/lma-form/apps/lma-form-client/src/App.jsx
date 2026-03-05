import { useState, useEffect } from "react";
import { FormClient } from "form-client";

/**
 * Main App component for the form client
 * Fetches form configuration and renders it using FormClient
 */
export function App() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch form configuration from server
    const fetchConfig = async () => {
      try {
        const response = await fetch("http://localhost:3000/");
        if (!response.ok) {
          throw new Error("Failed to fetch form configuration");
        }
        const data = await response.json();
        setConfig(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchConfig();
  }, []);

  const handleSubmit = (formData) => {
    console.log("Form submitted:", formData);
    // TODO: Send form data to server
  };

  if (loading) {
    return <div>Loading form...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!config) {
    return <div>No form configuration available</div>;
  }

  return (
    <div className="app">
      <h1>Form Client</h1>
      <FormClient config={config} onSubmit={handleSubmit} />
    </div>
  );
}
