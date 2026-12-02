import { useEffect, useRef, useState } from 'react'

const INICIAL = 1
const PASSO = 3

export default function FileirasSobDemanda({ secoes, children }) {
  const [limite, setLimite] = useState(INICIAL)
  const gatilho = useRef(null)
  const restantes = secoes.length - limite

  useEffect(() => {
    if (!gatilho.current) return undefined
    const observador = new IntersectionObserver(
      (entradas) => entradas.some((e) => e.isIntersecting) && setLimite((atual) => atual + PASSO),
      { rootMargin: '200px' },
    )
    observador.observe(gatilho.current)
    return () => observador.disconnect()
  }, [limite, restantes])

  return (
    <>
      {secoes.slice(0, limite).map(children)}
      {restantes > 0 && (
        <p className="mais">
          <button ref={gatilho} type="button" className="botao secundario" onClick={() => setLimite(limite + PASSO)}>
            Carregar mais fileiras ({restantes})
          </button>
        </p>
      )}
    </>
  )
}
