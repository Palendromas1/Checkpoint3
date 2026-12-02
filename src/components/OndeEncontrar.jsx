import { useEffect, useState } from 'react'
import { usePlataforma } from '../contexto/contexto.js'
import { buscarDisponibilidade, disponibilidadeEmCache, PAISES, TIPOS_DE_OFERTA } from '../servicos/disponibilidade.js'

const cores = {
  Netflix: '#b1060f', 'Prime Video': '#0f5d8c', 'Disney+': '#10256b', 'Apple TV': '#222222', 'Apple Books': '#8a3d00',
  Steam: '#14263f', GOG: '#4b1766', 'Epic Games Store': '#2a2a2a', 'Nintendo eShop': '#a3000f',
  'PlayStation Store': '#00439c', 'Microsoft Store': '#0b5a0b', 'Open Library': '#5b4423',
}

function Icone({ oferta }) {
  const [falhou, setFalhou] = useState(false)
  if (oferta.logo && !falhou) {
    return <img className="icone-servico" src={oferta.logo} alt="" width="40" height="40" loading="lazy" onError={() => setFalhou(true)} />
  }
  return (
    <span className="icone-servico" style={{ background: cores[oferta.servico] || '#33474f' }} aria-hidden="true">
      {oferta.servico.charAt(0)}
    </span>
  )
}

export default function OndeEncontrar({ obra }) {
  const { preferencias, definirPreferencia } = usePlataforma()
  const { pais, chaveTmdb } = preferencias
  const [pedido, setPedido] = useState(0)
  const [resposta, setResposta] = useState(null)
  const chave = `${obra.id}|${pais}|${chaveTmdb}|${pedido}`
  const guardada = pedido === 0 ? disponibilidadeEmCache(obra, pais, chaveTmdb) : null
  const atual = guardada || (resposta?.chave === chave ? resposta.resultado : null)
  const procurando = !atual

  useEffect(() => {
    if (!procurando) return undefined
    let valido = true
    buscarDisponibilidade(obra, pais, chaveTmdb).then((resultado) => valido && setResposta({ chave, resultado }))
    return () => {
      valido = false
    }
  }, [obra, pais, chaveTmdb, chave, procurando])

  const nomeDoPais = PAISES.find(([sigla]) => sigla === pais)?.[1] || pais
  const confirmadas = atual?.ofertas.filter((o) => o.tipo !== 'pagina') || []
  const paginas = atual?.ofertas.filter((o) => o.tipo === 'pagina') || []
  const audiovisual = obra.tipo === 'Filme' || obra.tipo === 'Série'

  const lista = (ofertas) => (
    <ul className="ofertas">
      {ofertas.map((oferta) => (
        <li key={`${oferta.servico}-${oferta.tipo}`}>
          <Icone oferta={oferta} />
          <span className="oferta-dados">
            <strong>{oferta.servico}</strong>
            <span>
              {TIPOS_DE_OFERTA[oferta.tipo]}
              {oferta.preco && ` · ${oferta.preco}`}
              {oferta.regional && ` · ${nomeDoPais}`}
            </span>
            <small>{[oferta.detalhe, `Fonte: ${oferta.fonte}`].filter(Boolean).join(' · ')}</small>
          </span>
          <a className="botao secundario pequeno" href={oferta.url} target="_blank" rel="noopener noreferrer">
            Abrir<span className="oculto"> {obra.titulo} em {oferta.servico} (nova aba)</span>
          </a>
        </li>
      ))}
    </ul>
  )

  return (
    <section className="onde" aria-labelledby="titulo-onde">
      <h3 id="titulo-onde">Onde encontrar legalmente</h3>
      <div className="linha">
        <label htmlFor="pais-busca" className="oculto">País para a pesquisa</label>
        <select id="pais-busca" value={pais} onChange={(e) => definirPreferencia('pais', e.target.value)}>
          {PAISES.map(([sigla, nome]) => <option key={sigla} value={sigla}>{nome}</option>)}
        </select>
        <button type="button" className="botao secundario" aria-disabled={procurando} onClick={() => !procurando && setPedido(pedido + 1)}>
          Atualizar pesquisa
        </button>
      </div>
      <p className="vazio" role="status">
        {procurando ? 'Pesquisando serviços…' : `Consultado em ${new Date(atual.data).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}.`}
      </p>
      {atual && (
        <>
          {confirmadas.length > 0 && lista(confirmadas)}
          {paginas.length > 0 && (
            <>
              <p className="aviso-oferta">
                Páginas oficiais da obra. A disponibilidade, o preço e a forma de acesso em {nomeDoPais} <strong>não foram confirmados</strong>.
              </p>
              {lista(paginas)}
            </>
          )}
          {atual.ofertas.length === 0 && <p className="alerta">Disponibilidade não encontrada em fontes confiáveis.</p>}
          {atual.falhas.length > 0 && (
            <p className="erro">Não foi possível consultar: {atual.falhas.join(', ')}. Tente atualizar a pesquisa.</p>
          )}
          {audiovisual && !chaveTmdb && (
            <p className="vazio">
              Para ver assinatura, aluguel e compra por país, informe uma chave do TMDB em{' '}
              <a href="#/configuracoes">Configurações</a>.
            </p>
          )}
        </>
      )}
    </section>
  )
}
