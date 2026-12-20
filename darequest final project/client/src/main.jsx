import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import dareQuestStore from "./store/dareQuestStore.jsx"
import { Provider } from 'react-redux';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={dareQuestStore}>
      <App />
    </Provider>
  </StrictMode>,
)
