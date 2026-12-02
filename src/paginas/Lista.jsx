import { useState } from 'react'
import { CapaDeLista } from '../components/CardLista.jsx'
import Compartilhar from '../components/Compartilhar.jsx'
import Confirmacao from '../components/Confirmacao.jsx'
import ItemDaLista from '../components/ItemDaLista.jsx'
import ModalObra from '../components/ModalObra.jsx'
import { usePlataforma } from '../contexto/contexto.js'
import {
  adicionarItem,
  alternarFavoritaLista,
  alternarSalva,
  excluirLista,
  favoritosDe,
  progressoDe,
  VISIBILIDADES,
} from '../dados/listas.js'

function Adicionar({ lista }) {
  const { obras, executar } = usePlataforma()
  const [busca, setBusca] = useState('')
  const termo = busca.trim().toLowerCase()
  const presentes = new Set(lista.itens.map((item) => item.obraId))
  const achadas = termo.length < 2 ? [] : obras.filter((o) => !presentes.has(o.id) && `${o.titulo} ${o.autor}`.toLowerCase().includes(termo))

  return (
    <section className="bloco-perfil" aria-labelledby="titulo-adicionar">
      <h2 id="titulo-adicionar">Adicionar obras</h2>
      <div className="campo">
        <label htmlFor="busca-obra-lista">Buscar no catálogo por título ou autor</label>
        <input id="busca-obra-lista" type="search" value={busca} autoComplete="off" onChange={(e) => setBusca(e.target.value)} />
      </div>
      <p className="vazio" role="status">
        {termo.length < 2 ? 'Digite pelo menos 2 letras.' : `${achadas.length} obra(s) encontrada(s).`}
      </p>
      <ul className="pessoas">
        {achadas.slice(0, 8).map((obra) => (
          <li key={obra.id}>
            <span><strong>{obra.titulo}</strong><small>{obra.tipo} · {obra.ano}</small></span>
            <button type="button" className="botao pequeno" onClick={() => executar(adicionarItem(lista.id, obra.id), `${obra.titulo} entrou na lista.`)}>
              Adicionar<span className="oculto"> {obra.titulo}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Lista({ lista }) {
  const { dados, obras, nomeDe, completos, executar } = usePlataforma()
  const [aberta, setAberta] = useState(null)
  const [pedido, setPedido] = useState(null)
  const eu = dados.usuarioAtual
  const dono = lista.donoId === eu
  const favorita = (dados.listasFavoritas[eu] || []).includes(lista.id)
  const salva = (dados.listasSalvas[eu] || []).includes(lista.id)
  const { feitas, total } = progressoDe(lista, completos)
  const percentual = total ? Math.round((feitas / total) * 100) : 0

  return (
    <div className="estreito">
      <a className="voltar" href="#/listas">← Voltar para listas</a>
      <CapaDeLista lista={lista} />
      <h1>{lista.titulo}</h1>
      {lista.descricao && <p>{lista.descricao}</p>}
      <p className="vazio">
        Por <a href={`#/usuarios/${lista.donoId}`}>{nomeDe(lista.donoId)}</a> · {total} {total === 1 ? 'obra' : 'obras'} ·{' '}
        {favoritosDe(dados, lista.id)} favoritos · {VISIBILIDADES[lista.visibilidade]}
      </p>

      <div className="progresso">
        <label htmlFor="progresso-lista">Seu progresso: {feitas} de {total} concluídas ({percentual}%)</label>
        <progress id="progresso-lista" max={total || 1} value={feitas} />
      </div>

      <div className="acoes bloco">
        {dono ? (
          <>
            <a className="botao secundario" href={`#/listas/${lista.id}/editar`}>Editar lista</a>
            <button
              type="button"
              className="botao perigo"
              onClick={() =>
                setPedido({
                  texto: `Excluir a lista "${lista.titulo}"? As obras continuam no catálogo.`,
                  botao: 'Excluir',
                  confirmar: () => {
                    window.location.hash = '/listas'
                    executar(excluirLista(lista.id), 'Lista excluída.')
                  },
                })
              }
            >
              Excluir lista
            </button>
          </>
        ) : (
          <>
            <button type="button" className="botao secundario" aria-pressed={favorita} onClick={() => executar(alternarFavoritaLista(lista.id))}>
              {favorita ? 'Favoritada' : 'Favoritar'}
            </button>
            <button type="button" className="botao secundario" aria-pressed={salva} onClick={() => executar(alternarSalva(lista.id))}>
              {salva ? 'Salva' : 'Salvar'}
            </button>
          </>
        )}
      </div>

      <section aria-labelledby="titulo-sequencia">
        <h2 id="titulo-sequencia">Sequência recomendada</h2>
        {total === 0 && <p className="vazio">Esta lista ainda não tem obras.</p>}
        <ol className="sequencia">
          {lista.itens.map((item, posicao) => {
            const obra = obras.find((o) => o.id === item.obraId)
            return (
              obra && (
                <ItemDaLista
                  key={item.obraId}
                  lista={lista}
                  item={item}
                  obra={obra}
                  posicao={posicao}
                  dono={dono}
                  aoAbrir={setAberta}
                  pedir={setPedido}
                />
              )
            )
          })}
        </ol>
      </section>

      {dono && <Adicionar lista={lista} />}
      {(dono || lista.visibilidade === 'publica') && <Compartilhar lista={lista} dono={dono} />}

      <Confirmacao pedido={pedido} aoFechar={() => setPedido(null)} />
      {aberta && <ModalObra obra={aberta} aoFechar={() => setAberta(null)} />}
    </div>
  )
}
