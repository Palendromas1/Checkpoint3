import { useCallback, useEffect, useRef, useState } from 'react'
import { usePlataforma } from '../contexto/contexto.js'
import { infoDoTipo } from '../dados/tipos.js'
import CardObra from './CardObra.jsx'

export default function Carrossel({ obras, rotulo, aoAbrir }) {
  const { completos, preferencias } = usePlataforma()
  const lista = useRef(null)
  const depois = useRef(null)
  const [limites, setLimites] = useState({ inicio: true, fim: true })

  const medir = useCallback(() => {
    const el = lista.current
    if (!el) return
    const inicio = el.scrollLeft <= 4
    const fim = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
    setLimites((atual) => (atual.inicio === inicio && atual.fim === fim ? atual : { inicio, fim }))
  }, [])

  useEffect(() => {
    const observador = new ResizeObserver(medir)
    observador.observe(lista.current)
    Array.from(lista.current.children).forEach((item) => observador.observe(item))
    return () => observador.disconnect()
  }, [medir, obras])

  function rolar(direcao) {
    if (direcao < 0 ? limites.inicio : limites.fim) return
    const semMovimento = preferencias.movimento === 'reduzido' || matchMedia('(prefers-reduced-motion: reduce)').matches
    lista.current.scrollBy({ left: direcao * lista.current.clientWidth * 0.85, behavior: semMovimento ? 'auto' : 'smooth' })
  }

  function moverFoco(evento) {
    const passo = { ArrowRight: 1, ArrowLeft: -1 }[evento.key]
    if (!passo) return
    const cartoes = Array.from(lista.current.querySelectorAll('.card'))
    const proximo = cartoes[cartoes.indexOf(evento.target) + passo]
    if (!proximo) return
    evento.preventDefault()
    proximo.focus()
  }

  const rolavel = !(limites.inicio && limites.fim)

  return (
    <div className="carrossel">
      {obras.length > 4 && (
        <button type="button" className="pular-fileira" onClick={() => depois.current.focus()}>
          Pular fileira<span className="oculto"> {rotulo}</span>
        </button>
      )}
      {rolavel && (
        <button type="button" className="seta anterior" aria-disabled={limites.inicio} tabIndex={limites.inicio ? -1 : 0} onClick={() => rolar(-1)} aria-label={`Voltar em ${rotulo}`}>
          <span aria-hidden="true">‹</span>
        </button>
      )}
      <ul className="fileira" ref={lista} onScroll={medir} onKeyDown={moverFoco}>
        {obras.map((obra) => (
          <li key={obra.id} style={{ '--proporcao': infoDoTipo[obra.tipo]?.proporcao }}>
            <CardObra obra={obra} completo={completos.includes(obra.id)} aoAbrir={aoAbrir} />
          </li>
        ))}
      </ul>
      {rolavel && (
        <button type="button" className="seta proxima" aria-disabled={limites.fim} tabIndex={limites.fim ? -1 : 0} onClick={() => rolar(1)} aria-label={`Avançar em ${rotulo}`}>
          <span aria-hidden="true">›</span>
        </button>
      )}
      <span ref={depois} tabIndex="-1" className="oculto">Fim da fileira {rotulo}</span>
    </div>
  )
}
