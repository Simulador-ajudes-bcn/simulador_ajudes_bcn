import { useState, useEffect } from "react";
import { FormEditor } from "form-editor";
import { getAppConfigFromDataset } from "lma-shared";
import { SurveyVersionsTable } from "./SurveyVersionsTable";
import { ClientView } from "./ClientView";
import "./App.css";

/**
 * Unified backend form application
 * Combines form editor and client with toggle functionality
 */
export function App() {
  const [mode, setMode] = useState("editor"); // "editor" or "client"
  const [config, setConfig] = useState(null);
  const [langs, setLangs] = useState(null);
  const [language] = useState("ca");
  const [loading, setLoading] = useState(true);
  const [versionLoading, setVersionLoading] = useState(false);
  const [error, setError] = useState(null);
  const [surveys, setSurveys] = useState([]);
  const [currentVersion, setCurrentVersion] = useState(null);

  // Cache to store fetched data by version ID
  const [dataCache, setDataCache] = useState({});

  // Read configuration from dataset attributes
  const appConfig = getAppConfigFromDataset();
  const formBackendUrl = appConfig.formBackendUrl;
  const i18nBackendUrl = appConfig.i18nBackendUrl;

  const rootElement = document.getElementById("root");
  const formsListUrl = rootElement?.dataset?.formslisturl || undefined;
  const appMainMenu = rootElement?.dataset?.mainmenu || undefined;
  const initialVersion = rootElement?.dataset?.currentversion;

  useEffect(() => {
    // Fetch surveys from API
    const fetchSurveys = async () => {
      if (formsListUrl) {
        try {
          const response = await fetch(formsListUrl);
          if (response.ok) {
            const data = await response.json();
            setSurveys(data.surveys || []);
          } else {
            console.error("Failed to fetch surveys:", response.statusText);
          }
        } catch (e) {
          console.error("Error fetching surveys:", e);
        }
      }
    };

    fetchSurveys();

    // Set initial version
    if (initialVersion) {
      setCurrentVersion(parseInt(initialVersion));
    }
  }, [formsListUrl, initialVersion]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Check if data is already cached for this version
        const cacheKey = currentVersion || "default";
        if (dataCache[cacheKey]) {
          // Use cached data
          setConfig(dataCache[cacheKey].config);
          setLangs(dataCache[cacheKey].langs);
          setLoading(false);
          setVersionLoading(false);
          return;
        }

        // Fetch form configuration
        const formUrl = currentVersion
          ? formBackendUrl.replace(/\/\d+$/, `/${currentVersion}`)
          : formBackendUrl;

        const formResponse = await fetch(formUrl);
        if (!formResponse.ok) {
          throw new Error("Failed to fetch form configuration");
        }
        const formData = await formResponse.json();
        setConfig(formData);

        // Fetch i18n data if URL is configured
        let i18nData = null;
        if (i18nBackendUrl) {
          const i18nResponse = await fetch(i18nBackendUrl);
          if (i18nResponse.ok) {
            i18nData = await i18nResponse.json();
            setLangs(i18nData);
          }
        }

        // Cache the fetched data
        setDataCache((prev) => ({
          ...prev,
          [cacheKey]: {
            config: formData,
            langs: i18nData,
          },
        }));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
        setVersionLoading(false);
      }
    };

    fetchData();
  }, [formBackendUrl, i18nBackendUrl, currentVersion]);

  const handleVersionSelect = (versionId) => {
    const cacheKey = versionId || "default";
    // Only set version loading if data is not cached
    if (!dataCache[cacheKey]) {
      setVersionLoading(true);
    }
    setCurrentVersion(versionId);
  };

  const handleFormUpdate = async ({ response }) => {
    // Reload surveys after form update
    if (response?.url) {
      const newVersionId = response.url.match(/\/(\d+)$/)?.[1];
      if (newVersionId) {
        // Clear cache for the updated version
        setDataCache((prev) => {
          const newCache = { ...prev };
          delete newCache[newVersionId];
          delete newCache["default"];
          return newCache;
        });

        // Refetch surveys list
        if (formsListUrl) {
          try {
            const surveysResponse = await fetch(formsListUrl);
            if (surveysResponse.ok) {
              const data = await surveysResponse.json();
              setSurveys(data.surveys || []);
            }
          } catch (e) {
            console.error("Error refetching surveys:", e);
          }
        }
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading form...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  if (!config) {
    return <div className="error">No form configuration available</div>;
  }

  return (
    <div className="backend-form-app">
      {/* Header with mode toggle and navigation */}
      <header className="app-header">
        <nav className="app-nav">
          <div className="mode-toggle">
            <button
              className={mode === "editor" ? "active" : ""}
              onClick={() => setMode("editor")}
            >
              ✏️ Editor
            </button>
            <button
              className={mode === "client" ? "active" : ""}
              onClick={() => setMode("client")}
            >
              👁️ Visualitzar
            </button>
          </div>
          <a href={appMainMenu} className="back-link">
            ⬅️ Torna a menú
          </a>
        </nav>
      </header>

      {/* Main content area */}
      <div className="app-content">
        <div className="form-container" style={{ position: "relative" }}>
          {versionLoading && (
            <div className="version-loading-overlay">
              <div className="loading">Carregant versió...</div>
            </div>
          )}
          {mode === "editor" ? (
            <FormEditor
              appConfig={{
                formBackendUrl: currentVersion
                  ? formBackendUrl.replace(/\/\d+$/, `/${currentVersion}`)
                  : formBackendUrl,
                i18nBackendUrl,
              }}
              onFormUpdate={handleFormUpdate}
            />
          ) : (
            <ClientView config={config} langs={langs} language={language} />
          )}
        </div>

        {/* Sidebar with survey versions */}
        <aside className="sidebar">
          <h3>Versions del formulari</h3>
          <SurveyVersionsTable
            surveys={surveys}
            currentVersion={currentVersion}
            onVersionSelect={handleVersionSelect}
          />
        </aside>
      </div>
    </div>
  );
}
