import { usePlataforma } from '../contexto/contexto.js'
import { alternarCompleto } from '../dados/acoes.js'
import { anotarItem, moverItem, removerItem } from '../dados/listas.js'
import { abrirComSetas } from '../hooks/useAcessibilidade.js'
import Capa from './Capa.jsx'
import ItemEditavel from './ItemEditavel.jsx'

const campoNota = [{ nome: 'nota', rotulo: 'Observação sobre esta obra', tipo: 'textarea', maximo: 300, opcional: true }]

export default function ItemDaLista({ lista, item, obra, posicao, dono, aoAbrir, pedir }) {
  const { completos, executar, avisar } = usePlataforma()
  const total = lista.itens.length
  const feita = completos.includes(obra.id)

  function mover(destino, elemento) {
    if (destino < 0 || destino >= total || destino === posicao) return
    executar(moverItem(lista.id, obra.id, destino))
    avisar(`${obra.titulo} agora está na posição ${destino + 1} de ${total}.`)
    setTimeout(() => elemento.isConnected && elemento.focus())
  }

  return (
    <li className={feita ? 'item-lista feito' : 'item-lista'}>
      <span className="posicao" aria-hidden="true">{posicao + 1}</span>
      <button type="button" className="miniatura" onClick={() => aoAbrir(obra)}>
        <Capa obra={obra} />
        <span className="oculto">Ver detalhes de {obra.titulo}</span>
      </button>
      <div className="item-lista-corpo">
        <h3>{obra.titulo}</h3>
        <p className="autoria">{obra.tipo} · {obra.ano} · {obra.autor}</p>
        <label className="chave">
          <input type="checkbox" checked={feita} onChange={() => executar(alternarCompleto(obra.id))} />
          <span>Concluída<span className="oculto">: {obra.titulo}</span></span>
        </label>
        {dono ? (
          <ItemEditavel
            nome={`observação de ${obra.titulo}`}
            campos={campoNota}
            inicial={item}
            aoEditar={({ nota }) => executar(anotarItem(lista.id, obra.id, nota), 'Observação salva.')}
          >
            <p className={item.nota ? 'nota' : 'vazio'}>{item.nota || 'Sem observação.'}</p>
          </ItemEditavel>
        ) : (
          item.nota && <p className="nota">{item.nota}</p>
        )}
        {dono && (
          <div className="acoes ordem">
            <button
              type="button"
              className="botao secundario pequeno"
              aria-disabled={posicao === 0}
              onClick={(e) => mover(posicao - 1, e.currentTarget)}
            >
              ↑ Subir<span className="oculto"> {obra.titulo}</span>
            </button>
            <button
              type="button"
              className="botao secundario pequeno"
              aria-disabled={posicao === total - 1}
              onClick={(e) => mover(posicao + 1, e.currentTarget)}
            >
              ↓ Descer<span className="oculto"> {obra.titulo}</span>
            </button>
            <select
              aria-label={`Posição de ${obra.titulo}`}
              value={posicao}
              onKeyDown={abrirComSetas}
              onChange={(e) => mover(Number(e.target.value), e.currentTarget)}
            >
              {lista.itens.map((_, n) => <option key={n} value={n}>Posição {n + 1}</option>)}
            </select>
            <button
              type="button"
              className="botao perigo pequeno"
              onClick={() =>
                pedir({
                  texto: `Remover ${obra.titulo} desta lista?`,
                  botao: 'Remover',
                  confirmar: () => executar(removerItem(lista.id, obra.id), 'Obra removida da lista.'),
                })
              }
            >
              Remover<span className="oculto"> {obra.titulo} da lista</span>
            </button>
          </div>
        )}
      </div>
    </li>
  )
}
