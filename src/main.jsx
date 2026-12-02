import { startTransition, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import LimiteDeErro from './components/LimiteDeErro.jsx'
import ProvedorPlataforma from './contexto/ProvedorPlataforma.jsx'
import { carregar } from './dados/armazenamento.js'

const iniciais = carregar()
const raiz = createRoot(document.getElementById('root'))

setTimeout(() => {
  startTransition(() => {
    raiz.render(
      <StrictMode>
        <LimiteDeErro>
          <ProvedorPlataforma iniciais={iniciais}>
            <App />
          </ProvedorPlataforma>
        </LimiteDeErro>
      </StrictMode>,
    )
  })
})
