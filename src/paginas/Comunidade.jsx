import { useState } from 'react'
import Confirmacao from '../components/Confirmacao.jsx'
import Formulario from '../components/Formulario.jsx'
import Membros from '../components/Membros.jsx'
import Topico from '../components/Topico.jsx'
import { usePlataforma } from '../contexto/contexto.js'
import { criarTopico, editarComunidade, entrar, excluirComunidade, sair } from '../dados/acoes.js'
import { camposDeComunidade, camposDeTopico } from '../dados/campos.js'
import { nomesDePapel, papel, podeParticipar } from '../dados/permissoes.js'
import { fecharComEsc } from '../hooks/useAcessibilidade.js'

export default function Comunidade({ comunidade }) {
  const { dados, obras, executar, nomeDe } = usePlataforma()
  const [pedido, setPedido] = useState(null)
  const [editando, setEditando] = useState(false)
  const eu = dados.usuarioAtual
  const meuPapel = papel(comunidade, eu)
  const topicos = dados.topicos
    .filter((topico) => topico.comunidadeId === comunidade.id)
    .sort((a, b) => b.data.localeCompare(a.data))
  const obra = obras.find((item) => item.id === comunidade.obraId)

  return (
    <div className="estreito">
      <a className="voltar" href="#/comunidades">← Voltar para comunidades</a>
      <h1>{comunidade.nome}</h1>
      <p>{comunidade.descricao}</p>
      <p className="vazio">
        {obra && `Sobre ${obra.titulo} · `}
        Administrada por {nomeDe(comunidade.adminId)} · Seu papel: <strong>{nomesDePapel[meuPapel]}</strong>
      </p>

      <div className="acoes bloco">
        {meuPapel === 'visitante' && (
          <button type="button" className="botao" onClick={() => executar(entrar(comunidade.id), 'Você entrou na comunidade.')}>
            Participar
          </button>
        )}
        {['membro', 'moderador'].includes(meuPapel) && (
          <button
            type="button"
            className="botao secundario"
            onClick={() =>
              setPedido({
                texto: `Sair de ${comunidade.nome}?`,
                botao: 'Sair',
                confirmar: () => executar(sair(comunidade.id), 'Você saiu da comunidade.'),
              })
            }
          >
            Sair da comunidade
          </button>
        )}
        {meuPapel === 'admin' && !editando && (
          <>
            <button type="button" className="botao secundario" onClick={() => setEditando(true)}>Editar comunidade</button>
            <button
              type="button"
              className="botao perigo"
              onClick={() =>
                setPedido({
                  texto: `Excluir ${comunidade.nome} e todos os seus tópicos? Essa ação não pode ser desfeita.`,
                  botao: 'Excluir',
                  confirmar: () => {
                    window.location.hash = '/comunidades'
                    executar(excluirComunidade(comunidade.id), 'Comunidade excluída.')
                  },
                })
              }
            >
              Excluir comunidade
            </button>
          </>
        )}
      </div>

      {editando && meuPapel === 'admin' && (
        <Formulario
          campos={camposDeComunidade(dados.comunidades, obras, comunidade.id)}
          inicial={{ ...comunidade, obraId: comunidade.obraId ?? '' }}
          botao="Salvar comunidade"
          focar
          escCancela
          aoSalvar={(valores) => {
            executar(
              editarComunidade(comunidade.id, { ...valores, obraId: Number(valores.obraId) || null }),
              'Comunidade atualizada.',
            )
            setEditando(false)
          }}
          aoCancelar={() => setEditando(false)}
        />
      )}

      {meuPapel === 'banido' ? (
        <p className="alerta">Você foi banido desta comunidade e não pode ver nem publicar conteúdo.</p>
      ) : (
        <>
          <section aria-labelledby="titulo-topicos">
            <h2 id="titulo-topicos">Tópicos ({topicos.length})</h2>
            {podeParticipar(comunidade, eu) ? (
              <details className="novo-topico" onKeyDown={fecharComEsc}>
                <summary className="botao">Novo tópico</summary>
                <Formulario
                  campos={camposDeTopico}
                  botao="Publicar tópico"
                  aoSalvar={(valores) => executar(criarTopico(comunidade.id, valores), 'Tópico criado.')}
                />
              </details>
            ) : (
              <p className="vazio">Participe da comunidade para criar tópicos e comentar.</p>
            )}
            {topicos.length === 0 && <p className="vazio">Ainda não há tópicos.</p>}
            {topicos.map((topico) => (
              <Topico key={topico.id} topico={topico} comunidade={comunidade} pedir={setPedido} />
            ))}
          </section>
          <Membros comunidade={comunidade} pedir={setPedido} />
        </>
      )}

      <Confirmacao pedido={pedido} aoFechar={() => setPedido(null)} />
    </div>
  )
}
