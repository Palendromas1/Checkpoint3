import { useId, useState } from 'react'

const PASSO = 8

export default function ListaPaginada({ itens, rotuloBusca, vazio, children }) {
  const [busca, setBusca] = useState('')
  const [limite, setLimite] = useState(PASSO)
  const id = useId()
  const filtrados = itens.filter((item) => item.nome.toLowerCase().includes(busca.trim().toLowerCase()))

  return (
    <>
      <div className="campo">
        <label htmlFor={id}>{rotuloBusca}</label>
        <input
          id={id}
          type="search"
          value={busca}
          autoComplete="off"
          onChange={(evento) => {
            setBusca(evento.target.value)
            setLimite(PASSO)
          }}
        />
      </div>
      <p className="oculto" role="status">{busca ? `${filtrados.length} resultados` : ''}</p>
      {filtrados.length === 0 && <p className="vazio">{vazio}</p>}
      <ul className="pessoas">{filtrados.slice(0, limite).map(children)}</ul>
      {filtrados.length > limite && (
        <button type="button" className="botao secundario" onClick={() => setLimite(limite + PASSO)}>
          Mostrar mais ({filtrados.length - limite} restantes)
        </button>
      )}
    </>
  )
}
