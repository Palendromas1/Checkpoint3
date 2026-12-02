import { usePlataforma } from '../contexto/contexto.js'
import { favoritosDe, progressoDe, VISIBILIDADES } from '../dados/listas.js'
import Capa from './Capa.jsx'

export function CapaDeLista({ lista }) {
  const { obras } = usePlataforma()
  if (lista.capa?.startsWith('data:image/')) return <img className="capa-lista" src={lista.capa} alt="" width="640" height="360" />
  const primeiras = lista.itens.slice(0, 4).map((item) => obras.find((obra) => obra.id === item.obraId)).filter(Boolean)

  return (
    <span className="capa-lista mosaico" aria-hidden="true">
      {primeiras.length === 0 ? <span className="mosaico-vazio">☰</span> : primeiras.map((obra) => <Capa key={obra.id} obra={obra} />)}
    </span>
  )
}

export default function CardLista({ lista }) {
  const { dados, nomeDe, completos } = usePlataforma()
  const { feitas, total } = progressoDe(lista, completos)

  return (
    <a className="card-lista" href={`#/listas/${lista.id}`}>
      <CapaDeLista lista={lista} />
      <span className="card-lista-texto">
        <strong>{lista.titulo}</strong>
        <small>Por {nomeDe(lista.donoId)}</small>
        <small>
          {total} {total === 1 ? 'obra' : 'obras'} · {favoritosDe(dados, lista.id)} favoritos
          {lista.visibilidade !== 'publica' && ` · ${VISIBILIDADES[lista.visibilidade]}`}
        </small>
        {feitas > 0 && <small>Você concluiu {feitas} de {total}</small>}
      </span>
    </a>
  )
}

export function GradeDeListas({ listas, vazio }) {
  if (listas.length === 0) return <p className="vazio">{vazio}</p>
  return (
    <ul className="grade-listas">
      {listas.map((lista) => (
        <li key={lista.id}><CardLista lista={lista} /></li>
      ))}
    </ul>
  )
}
