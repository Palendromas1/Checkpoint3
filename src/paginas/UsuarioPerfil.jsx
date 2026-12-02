import { useRef, useState } from 'react'
import Avatar from '../components/Avatar.jsx'
import { GradeDeListas } from '../components/CardLista.jsx'
import Confirmacao from '../components/Confirmacao.jsx'
import EditorPerfil from '../components/EditorPerfil.jsx'
import Fileira from '../components/Fileira.jsx'
import Historico from '../components/Historico.jsx'
import ModalObra from '../components/ModalObra.jsx'
import { usePlataforma } from '../contexto/contexto.js'
import { adicionarAmigo, removerAmigo } from '../dados/acoes.js'
import { podeVerLista } from '../dados/listas.js'
import { adicionadasRecentemente, historico } from '../dados/perfil.js'
import { amigosDe, nomesDePapel, papel, saoAmigos, visibilidade } from '../dados/permissoes.js'

export default function UsuarioPerfil({ usuario }) {
  const { dados, obras, executar, configDe } = usePlataforma()
  const [editando, setEditando] = useState(false)
  const [aberta, setAberta] = useState(null)
  const [pedido, setPedido] = useState(null)
  const botaoEditar = useRef(null)
  const config = configDe(usuario.id)
  const ver = visibilidade(dados, usuario.id, dados.usuarioAtual, config)
  const eu = usuario.id === dados.usuarioAtual
  const amigo = saoAmigos(dados.amizades, usuario.id, dados.usuarioAtual)
  const amigos = amigosDe(dados, usuario.id)
  const comunidades = dados.comunidades.filter((c) => c.membros.includes(usuario.id))
  const idsFavoritos = dados.favoritos[usuario.id] || []
  const favoritas = obras.filter((obra) => idsFavoritos.includes(obra.id))
  const concluidas = (dados.completos[usuario.id] || []).length
  const recentes = adicionadasRecentemente(dados, usuario.id, obras)

  const listas = dados.listas.filter((lista) => lista.donoId === usuario.id && podeVerLista(dados, lista, dados.usuarioAtual))
  const recebidas = dados.listas.filter((lista) => lista.compartilhadaCom.includes(usuario.id))

  const atividades = historico(dados, usuario.id).filter((item) => {
    if (item.listaId) return listas.some((lista) => lista.id === item.listaId)
    if (item.obraId) return ver.concluidas
    if (item.alvoId) return ver.perfil
    if (!item.comunidadeId) return ver.perfil
    const comunidade = dados.comunidades.find((c) => c.id === item.comunidadeId)
    return ver.comunidades && !comunidade?.banidos.includes(dados.usuarioAtual)
  })

  function fecharEditor() {
    setEditando(false)
    setTimeout(() => botaoEditar.current?.focus())
  }

  return (
    <div className="perfil">
      {!eu && (
        <button type="button" className="botao secundario pequeno" onClick={() => window.history.back()}>
          ← Voltar
        </button>
      )}

      <div className="perfil-topo">
        <Avatar foto={usuario.foto} alt={`Foto de ${usuario.nome}`} grande />
        <div className="perfil-dados">
          <h1>{usuario.nome}</h1>
          <p className="apelido">@{usuario.apelido}</p>
          {ver.perfil && (
            <>
              <p>{usuario.bio || 'Sem descrição.'}</p>
              <p className="vazio">
                Na plataforma desde{' '}
                <time dateTime={usuario.entrouEm}>
                  {new Date(usuario.entrouEm).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                </time>
              </p>
            </>
          )}
          <div className="acoes">
            {eu && !editando && (
              <button ref={botaoEditar} type="button" className="botao" onClick={() => setEditando(true)}>Editar perfil</button>
            )}
            {eu && <a className="botao secundario" href="#/configuracoes">Configurações</a>}
            {!eu && amigo && (
              <button
                type="button"
                className="botao secundario"
                onClick={() =>
                  setPedido({
                    texto: `Remover ${usuario.nome} dos seus amigos?`,
                    botao: 'Remover',
                    confirmar: () => executar(removerAmigo(usuario.id), `${usuario.nome} foi removido dos seus amigos.`),
                  })
                }
              >
                Remover amizade
              </button>
            )}
            {!eu && !amigo && config.privacidade.aceitarAmizades && (
              <button type="button" className="botao" onClick={() => executar(adicionarAmigo(usuario.id), `${usuario.nome} agora é seu amigo.`)}>
                Adicionar como amigo
              </button>
            )}
          </div>
          {!eu && !amigo && !config.privacidade.aceitarAmizades && <p className="vazio">Esta pessoa não aceita novos amigos.</p>}
        </div>
      </div>

      {editando && <EditorPerfil aoFechar={fecharEditor} />}

      {!ver.perfil ? (
        <p className="alerta">
          Este perfil é privado.
          {config.privacidade.perfil === 'amigos' && ' Somente amigos podem ver os detalhes.'}
        </p>
      ) : (
        <>
          <dl className="numeros">
            <div><dt>Amigos</dt><dd>{amigos.length}</dd></div>
            <div><dt>Comunidades</dt><dd>{ver.comunidades ? comunidades.length : '—'}</dd></div>
            <div><dt>Concluídas</dt><dd>{ver.concluidas ? concluidas : '—'}</dd></div>
            <div><dt>Favoritas</dt><dd>{ver.concluidas ? favoritas.length : '—'}</dd></div>
          </dl>

          {ver.concluidas ? (
            <div className="bloco-perfil fileiras">
              <Fileira
                id="titulo-favoritas"
                titulo="Obras favoritas"
                obras={favoritas}
                aoAbrir={setAberta}
                vazio={eu ? 'Abra uma obra e use "Favoritar" para destacá-la aqui.' : 'Nenhuma obra favorita.'}
              />
              <Fileira
                id="titulo-recentes"
                titulo="Adicionadas recentemente"
                descricao="Últimas obras concluídas, favoritadas ou cadastradas."
                obras={recentes}
                aoAbrir={setAberta}
                vazio="Nenhuma obra adicionada ainda."
              />
            </div>
          ) : (
            <p className="bloco-perfil vazio">Esta pessoa não mostra suas obras.</p>
          )}

          <section className="bloco-perfil" aria-labelledby="titulo-listas-usuario">
            <h2 id="titulo-listas-usuario">{eu ? 'Suas listas' : 'Listas'} ({listas.length})</h2>
            <GradeDeListas listas={listas} vazio={eu ? 'Você ainda não criou listas.' : 'Nenhuma lista disponível para você.'} />
            {eu && <a href="#/listas">Ver e criar listas</a>}
          </section>
          {eu && recebidas.length > 0 && (
            <section className="bloco-perfil" aria-labelledby="titulo-recebidas">
              <h2 id="titulo-recebidas">Compartilhadas com você</h2>
              <GradeDeListas listas={recebidas} />
            </section>
          )}

          <div className="perfil-colunas">
            <section className="bloco-perfil" aria-labelledby="titulo-historico">
              <h2 id="titulo-historico">Atividades recentes</h2>
              <Historico itens={atividades} />
            </section>
            <div>
              <section className="bloco-perfil" aria-labelledby="titulo-comunidades-usuario">
                <h2 id="titulo-comunidades-usuario">Comunidades</h2>
                {!ver.comunidades ? (
                  <p className="vazio">Esta pessoa não mostra suas comunidades.</p>
                ) : comunidades.length === 0 ? (
                  <p className="vazio">Não participa de comunidades.</p>
                ) : (
                  <ul className="pessoas rolavel" tabIndex="0" aria-label="Lista de comunidades">
                    {comunidades.map((c) => (
                      <li key={c.id}>
                        <a href={`#/comunidades/${c.id}`}>{c.nome}</a>
                        <small>{nomesDePapel[papel(c, usuario.id)]}</small>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              <section className="bloco-perfil" aria-labelledby="titulo-amigos-usuario">
                <h2 id="titulo-amigos-usuario">Amigos ({amigos.length})</h2>
                {amigos.length === 0 && <p className="vazio">Nenhum amigo ainda.</p>}
                <ul className="amigos-perfil">
                  {amigos.slice(0, 8).map((pessoa) => (
                    <li key={pessoa.id}>
                      <a href={`#/usuarios/${pessoa.id}`}>
                        <Avatar foto={pessoa.foto} />
                        {pessoa.nome}
                      </a>
                    </li>
                  ))}
                </ul>
                {eu && <a href="#/amigos">Gerenciar amigos</a>}
              </section>
            </div>
          </div>
        </>
      )}

      <Confirmacao pedido={pedido} aoFechar={() => setPedido(null)} />
      {aberta && <ModalObra obra={aberta} aoFechar={() => setAberta(null)} />}
    </div>
  )
}
