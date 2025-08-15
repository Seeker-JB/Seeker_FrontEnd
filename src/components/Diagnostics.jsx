import React, { useState } from 'react';
import { runDiagnostics, debugAuthState, testApiHealth } from '../utils/debugApi';

const Diagnostics = () => {
  const [diagnosticsResult, setDiagnosticsResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleRunDiagnostics = async () => {
    setLoading(true);
    try {
      const result = await runDiagnostics();
      setDiagnosticsResult(result);
    } catch (error) {
      console.error('Error running diagnostics:', error);
      setDiagnosticsResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleCheckAuth = () => {
    const authState = debugAuthState();
    setDiagnosticsResult({ authState, timestamp: new Date().toISOString() });
  };

  const handleTestHealth = async () => {
    setLoading(true);
    try {
      const result = await testApiHealth();
      setDiagnosticsResult({ healthCheck: result, timestamp: new Date().toISOString() });
    } catch (error) {
      setDiagnosticsResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4">
      <div className="card">
        <div className="card-header">
          <h3 className="card-title mb-0">🔧 API Diagnostics</h3>
        </div>
        <div className="card-body">
          <p className="text-muted mb-4">
            Use this tool to diagnose API connectivity issues and authentication problems.
          </p>
          
          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <button 
                className="btn btn-primary w-100" 
                onClick={handleRunDiagnostics}
                disabled={loading}
              >
                {loading ? '🔄 Running...' : '🔍 Full Diagnostics'}
              </button>
            </div>
            <div className="col-md-4">
              <button 
                className="btn btn-info w-100" 
                onClick={handleCheckAuth}
              >
                🔐 Check Auth State
              </button>
            </div>
            <div className="col-md-4">
              <button 
                className="btn btn-success w-100" 
                onClick={handleTestHealth}
                disabled={loading}
              >
                {loading ? '🔄 Testing...' : '💚 Health Check'}
              </button>
            </div>
          </div>

          {diagnosticsResult && (
            <div className="mt-4">
              <div className="card bg-light">
                <div className="card-header d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">📊 Results</h5>
                  <small className="text-muted">
                    {diagnosticsResult.timestamp && new Date(diagnosticsResult.timestamp).toLocaleString()}
                  </small>
                </div>
                <div className="card-body">
                  {/* Authentication State */}
                  {diagnosticsResult.authState && (
                    <div className="mb-4">
                      <h6 className="text-primary">🔐 Authentication State:</h6>
                      <div className="row">
                        {Object.entries(diagnosticsResult.authState).map(([key, value]) => (
                          <div key={key} className="col-md-6 mb-2">
                            <span className="badge bg-secondary me-2">{key}:</span>
                            <span className={value === 'Missing' ? 'text-danger' : 'text-success'}>
                              {value || 'Not set'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Health Check */}
                  {diagnosticsResult.healthCheck && (
                    <div className="mb-4">
                      <h6 className="text-primary">💚 Health Check:</h6>
                      <span className={`badge ${diagnosticsResult.healthCheck.success ? 'bg-success' : 'bg-danger'}`}>
                        {diagnosticsResult.healthCheck.success ? 'API is UP' : 'API is DOWN'}
                      </span>
                      {diagnosticsResult.healthCheck.error && (
                        <div className="text-danger mt-2">
                          <small>{diagnosticsResult.healthCheck.error}</small>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Endpoint Tests */}
                  {diagnosticsResult.endpointTests && (
                    <div className="mb-4">
                      <h6 className="text-primary">🌐 Endpoint Tests:</h6>
                      {Object.entries(diagnosticsResult.endpointTests).map(([name, result]) => (
                        <div key={name} className="mb-3 p-3 border rounded">
                          <div className="d-flex justify-content-between align-items-start">
                            <strong>{name}</strong>
                            <span className={`badge ${result.success ? 'bg-success' : 'bg-danger'}`}>
                              {result.success ? `✅ ${result.status}` : `❌ ${result.status || 'Failed'}`}
                            </span>
                          </div>
                          {result.error && (
                            <div className="text-danger mt-1">
                              <small>Error: {result.error}</small>
                            </div>
                          )}
                          {result.dataLength && (
                            <div className="text-muted mt-1">
                              <small>Data length: {result.dataLength}</small>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Error */}
                  {diagnosticsResult.error && (
                    <div className="alert alert-danger" role="alert">
                      <strong>Error:</strong> {diagnosticsResult.error}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="mt-4 p-3 bg-light rounded">
            <h6 className="text-info">💡 Common Issues & Solutions:</h6>
            <ul className="mb-0">
              <li><strong>500 Internal Server Error:</strong> Check Spring Boot logs for database or authentication errors</li>
              <li><strong>Missing JWT token:</strong> User needs to log in first</li>
              <li><strong>CORS issues:</strong> Ensure Spring Boot CORS configuration allows your React app origin</li>
              <li><strong>API is DOWN:</strong> Make sure Spring Boot application is running on port 8080</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Diagnostics;
