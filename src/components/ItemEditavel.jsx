import { useEffect, useRef, useState } from 'react'
import Formulario from './Formulario.jsx'

export default function ItemEditavel({ nome, campos, inicial, aoEditar, aoExcluir, children }) {
  const [editando, setEditando] = useState(false)
  const botaoEditar = useRef(null)
  const estavaEditando = useRef(false)

  useEffect(() => {
    if (estavaEditando.current && !editando) botaoEditar.current?.focus()
    estavaEditando.current = editando
  }, [editando])

  if (editando) {
    return (
      <Formulario
        campos={campos}
        inicial={inicial}
        botao="Salvar"
        focar
        escCancela
        aoSalvar={(valores) => {
          aoEditar(valores)
          setEditando(false)
        }}
        aoCancelar={() => setEditando(false)}
      />
    )
  }

  return (
    <div className="item">
      <div className="item-conteudo">{children}</div>
      <div className="acoes">
        {aoEditar && (
          <button ref={botaoEditar} type="button" className="botao secundario pequeno" onClick={() => setEditando(true)}>
            Editar<span className="oculto"> {nome}</span>
          </button>
        )}
        {aoExcluir && (
          <button type="button" className="botao perigo pequeno" onClick={aoExcluir}>
            Excluir<span className="oculto"> {nome}</span>
          </button>
        )}
      </div>
    </div>
  )
}
