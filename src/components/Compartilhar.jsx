import { useRef, useState } from 'react'
import { usePlataforma } from '../contexto/contexto.js'
import { codificarLista } from '../dados/compartilhamento.js'
import { compartilharCom, deixarDeCompartilhar } from '../dados/listas.js'
import { amigosDe } from '../dados/permissoes.js'
import { abrirComSetas } from '../hooks/useAcessibilidade.js'

export default function Compartilhar({ lista, dono }) {
  const { dados, obras, nomeDe, executar, avisar } = usePlataforma()
  const [amigo, setAmigo] = useState('')
  const campo = useRef(null)
  const base = `${window.location.origin}${window.location.pathname}`
  const portatil = `${base}#/compartilhada/${codificarLista(lista, nomeDe(lista.donoId), obras)}`
  const disponiveis = amigosDe(dados, dados.usuarioAtual).filter((a) => !lista.compartilhadaCom.includes(a.id))
  const escolhido = disponiveis.find((a) => a.id === amigo)

  async function copiar() {
    try {
      await navigator.clipboard.writeText(portatil)
      avisar('Link copiado.')
    } catch {
      campo.current.select()
      avisar('Não foi possível copiar automaticamente. O link está selecionado: use Ctrl+C.')
    }
  }

  return (
    <section className="bloco-perfil" aria-labelledby="titulo-compartilhar">
      <h2 id="titulo-compartilhar">Compartilhar</h2>
      <div className="campo">
        <label htmlFor="link-lista">Link com uma cópia da lista</label>
        <div className="linha">
          <input ref={campo} id="link-lista" readOnly value={portatil} onFocus={(e) => e.target.select()} />
          <button type="button" className="botao" onClick={copiar}>Copiar link</button>
        </div>
      </div>
      <p className="vazio">
        O link leva uma <strong>cópia</strong> do título, das obras, da ordem e das observações como estão agora. Quem
        abrir pode visualizar e salvar a própria cópia, mas não recebe alterações futuras, e a imagem de capa não vai
        junto. Sem servidor, não há sincronização entre computadores; o link só abre em outro aparelho se o site estiver
        publicado em um endereço acessível por ele.
      </p>
      {dono && (
        <>
          <div className="campo">
            <label htmlFor="amigo-lista">Compartilhar com um amigo neste navegador</label>
            <div className="linha">
              <select id="amigo-lista" value={amigo} onKeyDown={abrirComSetas} onChange={(e) => setAmigo(e.target.value)}>
                <option value="">{disponiveis.length ? 'Escolha um amigo' : 'Nenhum amigo disponível'}</option>
                {disponiveis.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
              </select>
              <button
                type="button"
                className="botao"
                aria-disabled={!escolhido}
                onClick={() => {
                  if (!escolhido) return
                  executar(compartilharCom(lista.id, escolhido.id), `Lista compartilhada com ${escolhido.nome}.`)
                  setAmigo('')
                }}
              >
                Compartilhar
              </button>
            </div>
          </div>
          {lista.compartilhadaCom.length > 0 && (
            <ul className="pessoas">
              {lista.compartilhadaCom.map((id) => (
                <li key={id}>
                  <a href={`#/usuarios/${id}`}>{nomeDe(id)}</a>
                  <button
                    type="button"
                    className="botao secundario pequeno"
                    onClick={() => executar(deixarDeCompartilhar(lista.id, id), `${nomeDe(id)} não recebe mais esta lista.`)}
                  >
                    Retirar acesso<span className="oculto"> de {nomeDe(id)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  )
}
