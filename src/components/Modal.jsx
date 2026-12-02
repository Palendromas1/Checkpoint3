import { useEffect, useId, useRef } from 'react'

export default function Modal({ titulo, aoFechar, largo, children }) {
  const dialogo = useRef(null)
  const idTitulo = useId()

  useEffect(() => {
    const elemento = dialogo.current
    const origem = document.activeElement
    elemento.showModal()
    return () => {
      elemento.close()
      setTimeout(() => {
        if (origem?.isConnected) origem.focus()
        else if (document.activeElement === document.body) document.querySelector('main')?.focus()
      })
    }
  }, [])

  return (
    <dialog
      ref={dialogo}
      className={largo ? 'modal largo' : 'modal'}
      aria-labelledby={idTitulo}
      onCancel={(evento) => {
        evento.preventDefault()
        aoFechar()
      }}
      onClick={(evento) => {
        if (evento.target === dialogo.current) aoFechar()
      }}
    >
      <div className="modal-caixa">
        <button type="button" className="botao secundario fechar" onClick={aoFechar} aria-label="Fechar">✕</button>
        <h2 id={idTitulo}>{titulo}</h2>
        {children}
      </div>
    </dialog>
  )
}
