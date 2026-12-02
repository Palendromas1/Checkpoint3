import { useState } from 'react'
import { usePlataforma } from '../contexto/contexto.js'
import { alternarCompleto, alternarFavorito, excluirObra } from '../dados/acoes.js'
import { formatarData, infoDoTipo } from '../dados/tipos.js'
import AdicionarALista from './AdicionarALista.jsx'
import Avaliacao from './Avaliacao.jsx'
import Capa from './Capa.jsx'
import Modal from './Modal.jsx'
import OndeEncontrar from './OndeEncontrar.jsx'

function Ficha({ obra }) {
  const rotulos = infoDoTipo[obra.tipo]
  const jogo = obra.tipo === 'Jogo'
  const linhas = [
    [rotulos.autor, obra.autor],
    ['Publicadora', obra.publicadora],
    [jogo ? 'Data de lançamento' : 'Ano de lançamento', obra.dataLancamento ? formatarData(obra.dataLancamento) : obra.ano],
    ['Plataformas', obra.plataformas?.join(', ')],
    ['Classificação indicativa', obra.classificacao],
    ['País de origem', obra.pais],
    ['Idioma original', obra.idioma],
    [obra.tipo === 'Livro' ? 'Extensão' : 'Duração', obra.duracao],
    [rotulos.elenco, obra.elenco?.join(', ')],
    ['Premiações', obra.premios],
  ].filter(([, valor]) => valor)

  return (
    <dl className="ficha">
      {linhas.map(([nome, valor]) => (
        <div key={nome}>
          <dt>{nome}</dt>
          <dd>{valor}</dd>
        </div>
      ))}
    </dl>
  )
}

export default function ModalObra({ obra, aoFechar }) {
  const { dados, completos, executar } = usePlataforma()
  const [confirmando, setConfirmando] = useState(false)
  const completo = completos.includes(obra.id)
  const favorita = (dados.favoritos[dados.usuarioAtual] || []).includes(obra.id)
  const comunidade = dados.comunidades.find((item) => item.obraId === obra.id)
  const minha = obra.criadorId === dados.usuarioAtual

  return (
    <Modal titulo={obra.titulo} aoFechar={aoFechar} largo>
      <div className="modal-obra">
        <Capa obra={obra} alt={`Capa de ${obra.titulo}`} prioridade />
        <div>
          <p className="chips-obra">
            <span className="chip">{obra.tipo}</span>
            <span className="chip">{obra.genero}</span>
            {obra.temas?.map((tema) => (
              <span className="chip suave" key={tema}>{tema}</span>
            ))}
          </p>
          <h3>Sinopse</h3>
          <p>{obra.descricao || 'Sem sinopse cadastrada.'}</p>
        </div>
      </div>
      <h3>Ficha técnica</h3>
      <Ficha obra={obra} />
      <OndeEncontrar obra={obra} />
      <h3>Avaliação</h3>
      <Avaliacao obra={obra} />
      <div className="acoes bloco">
        <button type="button" className="botao" onClick={() => executar(alternarCompleto(obra.id))}>
          {completo ? 'Desmarcar concluída' : 'Marcar como concluída'}
        </button>
        <button type="button" className="botao secundario" onClick={() => executar(alternarFavorito(obra.id))}>
          {favorita ? '★ Remover dos favoritos' : '☆ Favoritar'}
        </button>
        <a className="botao secundario" href={comunidade ? `#/comunidades/${comunidade.id}` : `#/comunidades/nova/${obra.id}`}>
          {comunidade ? 'Ver comunidade' : 'Criar comunidade'}
        </a>
        {minha && <a className="botao secundario" href={`#/obras/${obra.id}`}>Editar obra</a>}
        {minha && !confirmando && (
          <button type="button" className="botao perigo" onClick={() => setConfirmando(true)}>Excluir obra</button>
        )}
        {confirmando && (
          <button
            type="button"
            className="botao perigo"
            autoFocus
            onClick={() => {
              aoFechar()
              executar(excluirObra(obra.id), 'Obra excluída.')
            }}
          >
            Confirmar exclusão
          </button>
        )}
        {confirmando && (
          <button type="button" className="botao secundario" onClick={() => setConfirmando(false)}>Cancelar exclusão</button>
        )}
      </div>
      <AdicionarALista obra={obra} />
      <p className="mensagem" role="status">
        {completo ? 'Esta obra está na sua lista de concluídas.' : ''}
      </p>
    </Modal>
  )
}
