import { usePlataforma } from '../contexto/contexto.js'
import { avaliar } from '../dados/acoes.js'

export function Estrelas({ media }) {
  const cheias = Math.round(media)
  return (
    <span className="estrelas" aria-hidden="true">
      {'★'.repeat(cheias)}
      {'☆'.repeat(5 - cheias)}
    </span>
  )
}

export default function Avaliacao({ obra }) {
  const { mediaDe, executar } = usePlataforma()
  const { media, total, minha } = mediaDe(obra.id)

  return (
    <div className="avaliacao">
      <p>
        <Estrelas media={media} />{' '}
        <strong>{total ? media.toFixed(1).replace('.', ',') : 'Sem notas'}</strong>
        {total > 0 && <span className="vazio"> · {total} avaliações da comunidade</span>}
      </p>
      <div className="linha" role="group" aria-label="Sua avaliação">
        {[1, 2, 3, 4, 5].map((nota) => (
          <button
            key={nota}
            type="button"
            className="botao secundario pequeno"
            aria-pressed={minha === nota}
            aria-label={`${nota} ${nota === 1 ? 'estrela' : 'estrelas'}`}
            onClick={() =>
              executar(avaliar(obra.id, minha === nota ? 0 : nota), minha === nota ? 'Sua nota foi removida.' : `Você deu ${nota} ★ para ${obra.titulo}.`)
            }
          >
            {nota} ★
          </button>
        ))}
      </div>
      <p className="vazio">{minha ? `Sua nota: ${minha} ★ (clique de novo para remover)` : 'Você ainda não avaliou.'}</p>
    </div>
  )
}
