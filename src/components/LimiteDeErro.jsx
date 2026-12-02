import { Component } from 'react'

export default class LimiteDeErro extends Component {
  state = { falhou: false }

  static getDerivedStateFromError() {
    return { falhou: true }
  }

  render() {
    if (!this.state.falhou) return this.props.children

    return (
      <main className="estreito" role="alert">
        <h1>Algo deu errado</h1>
        <p>A tela não pôde ser exibida. Seus dados continuam salvos neste navegador.</p>
        <p className="acoes">
          <button type="button" className="botao" onClick={() => window.location.reload()}>Recarregar a página</button>
          <a className="botao secundario" href="#/" onClick={() => setTimeout(() => window.location.reload())}>
            Ir para o início
          </a>
        </p>
      </main>
    )
  }
}
