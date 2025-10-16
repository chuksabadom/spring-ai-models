import { useState, useCallback } from 'react';
import './App.css';

function App() {
  const [sharedPrompt, setSharedPrompt] = useState('');
  const [responses, setResponses] = useState({});
  const [loading, setLoading] = useState({});
  const [responseOrder, setResponseOrder] = useState([]);

  // Models list with multiple Ollama models
  const models = [
    { id: 'openai', name: 'OpenAI (GPT-4o)', color: '#2ECC71' },
    { id: 'anthropic', name: 'Anthropic (Claude)', color: '#9B59B6' },
    { id: 'ollama', name: 'Ollama (deepseek-coder-v2)', color: '#4D5CE8', modelName: 'deepseek-coder-v2:16b' },
    { id: 'ollama', name: 'Ollama (llama3.1)', color: '#5B9CF0', modelName: 'llama3.1:latest' },
    { id: 'ollama', name: 'Ollama (gemma3)', color: '#E32817', modelName: 'gemma3:latest' },
    { id: 'ollama', name: 'Ollama (qwen3)', color: '#F05B97', modelName: 'qwen3:4b' }
  ];

  const handlePromptChange = useCallback((value) => {
    setSharedPrompt(value);
  }, []);

  const fetchModelResponse = useCallback(async (modelId, prompt, modelName) => {
    try {
      const encodedPrompt = encodeURIComponent(prompt);
      let url;

      if (modelName) {
        // Ollama models: message as path variable + model as query param
        url = `http://localhost:8080/api/${modelId}/${encodedPrompt}?model=${encodeURIComponent(modelName)}`;
      } else {
        // Other models: use the old path
        url = `http://localhost:8080/api/${modelId}/${encodedPrompt}`;
      }

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      return await response.text();
    } catch (error) {
      return `Error: ${error.message}`;
    }
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!sharedPrompt.trim()) return;

    setResponseOrder([]);

    // Initialize loading and responses
    const initialLoading = {};
    const initialResponses = {};
    models.forEach(model => {
      initialLoading[model.name] = true;
      initialResponses[model.name] = 'Loading...';
    });
    setLoading(initialLoading);
    setResponses(initialResponses);

    // Fetch all models in parallel
    models.forEach(model => {
      fetchModelResponse(model.id, sharedPrompt, model.modelName)
        .then(response => {
          setResponses(prev => ({ ...prev, [model.name]: response }));
          setResponseOrder(prev => [...prev, model.name]);
          setLoading(prev => ({ ...prev, [model.name]: false }));
        })
        .catch(error => {
          setResponses(prev => ({ ...prev, [model.name]: `Error: ${error.message}` }));
          setLoading(prev => ({ ...prev, [model.name]: false }));
        });
    });
  }, [sharedPrompt, fetchModelResponse, models]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }, [handleSubmit]);

  const isLoading = Object.values(loading).some(status => status);

  return (
    <div className="app-container">
      <h1>Exploring Different LLM Models</h1>

      <div className="shared-prompt-container">
        <div className="shared-prompt-area">
          <textarea
            placeholder="Enter a prompt to send to all models..."
            value={sharedPrompt}
            onChange={(e) => handlePromptChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
          />
          <button
            onClick={handleSubmit}
            disabled={isLoading || !sharedPrompt.trim()}
            className="submit-all-btn"
          >
            {isLoading ? 'Sending...' : 'Compare All Models'}
          </button>
        </div>
      </div>

      {responseOrder.length > 0 && (
        <div className="response-order">
          <h3>Response Order:</h3>
          <ol>
            {responseOrder.map((modelName, index) => {
              const model = models.find(m => m.name === modelName);
              return (
                <li key={modelName} style={{ color: model.color }}>
                  {model.name} {index === 0 ? '(fastest)' : ''}
                </li>
              );
            })}
          </ol>
        </div>
      )}

      <div className="model-grid">
        {models.map(model => (
          <div
            key={model.name}
            className="model-box"
            style={{
              borderColor: model.color,
              boxShadow: responseOrder[0] === model.name ? `0 0 15px ${model.color}` : 'none'
            }}
          >
            <h2 style={{ color: model.color }}>
              {model.name}
              {responseOrder.includes(model.name) && (
                <span className="response-badge">
                  {responseOrder.indexOf(model.name) + 1}
                </span>
              )}
            </h2>

            <div className="response-area">
              <h3>Response:</h3>
              <div className="response-content">
                {responses[model.name] ? (
                  <div className="response-text">{responses[model.name]}</div>
                ) : (
                  <div className="placeholder-text">Response will appear here</div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
