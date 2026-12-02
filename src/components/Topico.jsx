import { usePlataforma } from '../contexto/contexto.js'
import { comentar, editarComentario, editarTopico, excluirComentario, excluirTopico } from '../dados/acoes.js'
import { podeEditar, podeExcluir, podeParticipar } from '../dados/permissoes.js'
import { camposDeTopico } from '../dados/campos.js'
import Autoria from './Autoria.jsx'
import Formulario from './Formulario.jsx'
import ItemEditavel from './ItemEditavel.jsx'

const campoComentario = (rotulo) => [{ nome: 'texto', rotulo, minimo: 3, maximo: 300 }]

export default function Topico({ topico, comunidade, pedir }) {
  const { dados, executar, nomeDe } = usePlataforma()
  const eu = dados.usuarioAtual

  return (
    <article className="topico">
      <ItemEditavel
        nome={`tópico: ${topico.titulo}`}
        campos={camposDeTopico}
        inicial={topico}
        aoEditar={
          podeEditar(comunidade, topico, eu)
            ? (valores) => executar(editarTopico(topico.id, valores), 'Tópico atualizado.')
            : undefined
        }
        aoExcluir={
          podeExcluir(comunidade, topico, eu)
            ? () =>
                pedir({
                  texto: `Excluir o tópico "${topico.titulo}" e seus comentários? Essa ação não pode ser desfeita.`,
                  botao: 'Excluir',
                  confirmar: () => executar(excluirTopico(topico.id), 'Tópico excluído.'),
                })
            : undefined
        }
      >
        <h3>{topico.titulo}</h3>
        <Autoria autorId={topico.autorId} data={topico.data} />
        {topico.descricao && <p>{topico.descricao}</p>}
      </ItemEditavel>

      {topico.comentarios.length > 0 && (
        <ul className="comentarios">
          {topico.comentarios.map((comentario) => (
            <li key={comentario.id}>
              <ItemEditavel
                nome={`comentário de ${nomeDe(comentario.autorId)}: ${comentario.texto}`}
                campos={campoComentario('Editar comentário')}
                inicial={comentario}
                aoEditar={
                  podeEditar(comunidade, comentario, eu)
                    ? ({ texto }) => executar(editarComentario(topico.id, comentario.id, texto), 'Comentário atualizado.')
                    : undefined
                }
                aoExcluir={
                  podeExcluir(comunidade, comentario, eu)
                    ? () =>
                        pedir({
                          texto: `Excluir o comentário "${comentario.texto}"?`,
                          botao: 'Excluir',
                          confirmar: () => executar(excluirComentario(topico.id, comentario.id), 'Comentário excluído.'),
                        })
                    : undefined
                }
              >
                <Autoria autorId={comentario.autorId} data={comentario.data} />
                <p>{comentario.texto}</p>
              </ItemEditavel>
            </li>
          ))}
        </ul>
      )}

      {podeParticipar(comunidade, eu) && (
        <Formulario
          campos={campoComentario(`Comentar em "${topico.titulo}"`)}
          botao="Comentar"
          aoSalvar={({ texto }) => executar(comentar(topico.id, texto), 'Comentário publicado.')}
        />
      )}
    </article>
  )
}
