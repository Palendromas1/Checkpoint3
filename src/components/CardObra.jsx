import { usePlataforma } from '../contexto/contexto.js'
import Capa from './Capa.jsx'

export default function CardObra({ obra, completo, aoAbrir, prioridade }) {
  const { mediaDe } = usePlataforma()
  const { media, total } = mediaDe(obra.id)
  const nota = total ? media.toFixed(1).replace('.', ',') : ''

  return (
    <button type="button" className="card" onClick={() => aoAbrir(obra)}>
      <span className="card-capa">
        {!obra.imagem && <span className="oculto">Sem capa cadastrada. </span>}
        <Capa obra={obra} prioridade={prioridade} />
        <span className="card-previa" aria-hidden="true">
          <span>{obra.genero}</span>
          <span className="card-resumo">{obra.descricao}</span>
          <span className="card-chamada">Ver detalhes →</span>
        </span>
      </span>
      <span className="card-rodape">
        <strong>{obra.titulo}</strong>
        <small>
          {obra.tipo} · {obra.ano}
          {nota && (
            <>
              {' · '}
              <svg className="estrela" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2l3 6.6 7 .8-5.2 4.8 1.4 7-6.2-3.6-6.2 3.6 1.4-7L2 9.4l7-.8z" />
              </svg>
              <span className="oculto">nota</span> {nota}
            </>
          )}
        </small>
        <small>{obra.autor}</small>
      </span>
      {completo && (
        <span className="check">
          <span aria-hidden="true">✓</span>
          <span className="oculto">Concluída</span>
        </span>
      )}
    </button>
  )
}
