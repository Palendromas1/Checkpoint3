import { useEffect, useState } from 'react'
import { usePlataforma } from '../contexto/contexto.js'
import { infoDoTipo } from '../dados/tipos.js'
import { capaEmCache, chaveDaCapa, procurarCapa } from '../servicos/capas.js'

function useCapa(obra, ativo) {
  const chave = chaveDaCapa(obra)
  const conhecida = obra.imagem ?? capaEmCache(chave)
  const [achada, setAchada] = useState({ chave: '', url: '' })

  useEffect(() => {
    if (!ativo || conhecida !== undefined) return undefined
    let valido = true
    procurarCapa(obra).then((url) => valido && setAchada({ chave, url }))
    return () => {
      valido = false
    }
  }, [obra, chave, conhecida, ativo])

  if (!ativo) return { url: '', procurando: false }
  if (conhecida !== undefined) return { url: conhecida, procurando: false }
  if (achada.chave === chave) return { url: achada.url, procurando: false }
  return { url: '', procurando: true }
}

export default function Capa({ obra, alt = '', prioridade }) {
  const { preferencias } = usePlataforma()
  const { url, procurando } = useCapa(obra, preferencias.capas)
  const [falha, setFalha] = useState('')
  const [carregada, setCarregada] = useState('')
  const mostrar = Boolean(url) && falha !== url
  const carregando = procurando || (mostrar && carregada !== url)
  const semRotulo = obra.semCapa || !preferencias.capas

  return (
    <span className={obra.tipo === 'Jogo' ? 'capa capa-jogo' : 'capa'} style={{ '--cor1': obra.cor1 || '#17303a', '--cor2': obra.cor2 || '#0b151c' }}>
      {!mostrar && <span className="capa-icone" aria-hidden="true">{obra.icone || infoDoTipo[obra.tipo]?.icone}</span>}
      {!semRotulo && (carregando || !mostrar) && (
        <span className="capa-estado" aria-hidden="true">{carregando ? 'Carregando capa…' : 'Sem capa'}</span>
      )}
      {mostrar && (
        <img
          src={url}
          alt={alt}
          width="200"
          height="300"
          loading={prioridade ? 'eager' : 'lazy'}
          fetchPriority={prioridade ? 'high' : 'auto'}
          decoding="async"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
          onLoad={() => setCarregada(url)}
          onError={() => setFalha(url)}
        />
      )}
    </span>
  )
}
