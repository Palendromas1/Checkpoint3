import { useId, useState } from 'react'
import Confirmacao from '../components/Confirmacao.jsx'
import { usePlataforma } from '../contexto/contexto.js'
import { PAISES } from '../servicos/disponibilidade.js'
import { definirNotificacao, definirPrivacidade, restaurarConfiguracoes, trocarUsuario } from '../dados/acoes.js'

function Opcoes({ legenda, valor, opcoes, aoMudar }) {
  const nome = useId()
  return (
    <fieldset className="opcoes">
      <legend>{legenda}</legend>
      {opcoes.map(([chave, texto]) => (
        <label key={chave}>
          <input type="radio" name={nome} checked={valor === chave} onChange={() => aoMudar(chave)} />
          {texto}
        </label>
      ))}
    </fieldset>
  )
}

function Chave({ texto, descricao, marcado, aoMudar, desabilitado }) {
  return (
    <label className="chave">
      <input type="checkbox" checked={marcado} disabled={desabilitado} onChange={(e) => aoMudar(e.target.checked)} />
      <span>
        {texto}
        {descricao && <small>{descricao}</small>}
      </span>
    </label>
  )
}

export default function Configuracoes() {
  const { dados, eu, nomeDe, minhaConfig, executar, avisar, tema, escolherTema, preferencias, definirPreferencia, restaurarAparencia } =
    usePlataforma()
  const [pedido, setPedido] = useState(null)
  const [escolhido, setEscolhido] = useState(eu.id)
  const [chaveDigitada, setChaveDigitada] = useState(preferencias.chaveTmdb)
  const { privacidade, notificacoes } = minhaConfig

  return (
    <div className="estreito">
      <h1>Configurações</h1>
      <p className="vazio">
        Preferências do aplicativo, salvas automaticamente neste navegador. Foto, nome e descrição são editados no{' '}
        <a href="#/perfil">seu perfil</a>. Esta versão não tem login, por isso não há senha para alterar.
      </p>

      <section aria-labelledby="cfg-aparencia">
        <h2 id="cfg-aparencia">Aparência e acessibilidade</h2>
        <Opcoes
          legenda="Tema"
          valor={tema}
          aoMudar={(valor) => {
            escolherTema(valor)
            avisar('Tema atualizado.')
          }}
          opcoes={[['claro', 'Modo claro'], ['escuro', 'Modo escuro'], ['sistema', 'Seguir o sistema']]}
        />
        <Opcoes
          legenda="Tamanho do texto"
          valor={preferencias.fonte}
          aoMudar={(valor) => definirPreferencia('fonte', valor)}
          opcoes={[['normal', 'Normal'], ['grande', 'Grande'], ['maior', 'Muito grande']]}
        />
        <Chave
          texto="Alto contraste"
          descricao="Reforça cores e bordas para facilitar a leitura."
          marcado={preferencias.contraste === 'alto'}
          aoMudar={(ligado) => definirPreferencia('contraste', ligado ? 'alto' : 'padrao')}
        />
        <Chave
          texto="Reduzir animações"
          descricao="Desativa transições e rolagem suave."
          marcado={preferencias.movimento === 'reduzido'}
          aoMudar={(ligado) => definirPreferencia('movimento', ligado ? 'reduzido' : 'padrao')}
        />
        <Chave
          texto="Mostrar capas das obras"
          descricao="Desligue para economizar dados; o app usa ilustrações simples no lugar."
          marcado={preferencias.capas}
          aoMudar={(ligado) => definirPreferencia('capas', ligado)}
        />
      </section>

      <section aria-labelledby="cfg-privacidade">
        <h2 id="cfg-privacidade">Privacidade do perfil</h2>
        <Opcoes
          legenda="Quem pode ver o seu perfil"
          valor={privacidade.perfil}
          aoMudar={(valor) => executar(definirPrivacidade('perfil', valor), 'Privacidade atualizada.')}
          opcoes={[['todos', 'Todos'], ['amigos', 'Somente amigos'], ['ninguem', 'Ninguém']]}
        />
        <Chave
          texto="Mostrar minhas comunidades"
          marcado={privacidade.comunidades}
          desabilitado={privacidade.perfil === 'ninguem'}
          aoMudar={(ligado) => executar(definirPrivacidade('comunidades', ligado), 'Privacidade atualizada.')}
        />
        <Chave
          texto="Mostrar minhas obras concluídas"
          marcado={privacidade.concluidas}
          desabilitado={privacidade.perfil === 'ninguem'}
          aoMudar={(ligado) => executar(definirPrivacidade('concluidas', ligado), 'Privacidade atualizada.')}
        />
        <Chave
          texto="Aceitar que outras pessoas me adicionem como amigo"
          marcado={privacidade.aceitarAmizades}
          aoMudar={(ligado) => executar(definirPrivacidade('aceitarAmizades', ligado), 'Privacidade atualizada.')}
        />
      </section>

      <section aria-labelledby="cfg-notificacoes">
        <h2 id="cfg-notificacoes">Notificações</h2>
        <Chave
          texto="Receber notificações"
          descricao="Chave geral: desligada, nenhuma notificação nova é criada para você."
          marcado={notificacoes.ativas}
          aoMudar={(ligado) => executar(definirNotificacao('ativas', ligado), 'Notificações atualizadas.')}
        />
        {[
          ['comentarios', 'Comentários nos meus tópicos'],
          ['moderacao', 'Moderação (promoções, banimentos e desbanimentos)'],
          ['amizades', 'Novos amigos'],
          ['novosTopicos', 'Novos tópicos nas comunidades de que participo'],
          ['listas', 'Listas compartilhadas comigo'],
        ].map(([chave, texto]) => (
          <Chave
            key={chave}
            texto={texto}
            marcado={notificacoes[chave]}
            desabilitado={!notificacoes.ativas}
            aoMudar={(ligado) => executar(definirNotificacao(chave, ligado), 'Notificações atualizadas.')}
          />
        ))}
      </section>

      <section aria-labelledby="cfg-disponibilidade">
        <h2 id="cfg-disponibilidade">Onde encontrar as obras</h2>
        <div className="campo">
          <label htmlFor="cfg-pais">Seu país</label>
          <select id="cfg-pais" value={preferencias.pais} onChange={(e) => definirPreferencia('pais', e.target.value)}>
            {PAISES.map(([sigla, nome]) => <option key={sigla} value={sigla}>{nome}</option>)}
          </select>
        </div>
        <form
          className="campo"
          onSubmit={(evento) => {
            evento.preventDefault()
            definirPreferencia('chaveTmdb', chaveDigitada.trim())
            avisar(chaveDigitada.trim() ? 'Chave salva.' : 'Chave removida.')
          }}
        >
          <label htmlFor="cfg-tmdb">Chave de API do TMDB (opcional)</label>
          <div className="linha">
            <input id="cfg-tmdb" type="password" value={chaveDigitada} autoComplete="off" onChange={(e) => setChaveDigitada(e.target.value)} />
            <button type="submit" className="botao">Salvar chave</button>
          </div>
          <p className="vazio">
            Habilita assinatura, aluguel e compra de filmes e séries por país (dados da JustWatch). A chave fica apenas
            neste navegador. Obtenha uma em{' '}
            <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener noreferrer">themoviedb.org (nova aba)</a>.
          </p>
        </form>
      </section>

      <section aria-labelledby="cfg-teste">
        <h2 id="cfg-teste">Usuário de teste</h2>
        <p className="vazio">Troque de usuário para testar amizades, permissões e notificações de outras pessoas.</p>
        <div className="campo">
          <label htmlFor="usuario-atual">Usuário atual</label>
          <div className="linha">
            <select id="usuario-atual" value={escolhido} onChange={(evento) => setEscolhido(evento.target.value)}>
              {dados.usuarios.map((usuario) => (
                <option key={usuario.id} value={usuario.id}>{usuario.nome} ({usuario.id})</option>
              ))}
            </select>
            <button
              type="button"
              className="botao"
              aria-disabled={escolhido === eu.id}
              onClick={() => escolhido !== eu.id && executar(trocarUsuario(escolhido), `Agora você é ${nomeDe(escolhido)}.`)}
            >
              Trocar usuário
            </button>
          </div>
        </div>
      </section>

      <section aria-labelledby="cfg-restaurar">
        <h2 id="cfg-restaurar">Restaurar padrões</h2>
        <p className="vazio">
          Volta aparência, acessibilidade, privacidade e notificações ao padrão. Seus dados (obras, tópicos, amigos e
          notas) não são apagados.
        </p>
        <button
          type="button"
          className="botao perigo"
          onClick={() =>
            setPedido({
              texto: 'Restaurar todas as configurações para o padrão?',
              botao: 'Restaurar',
              confirmar: () => {
                restaurarAparencia()
                setChaveDigitada('')
                executar(restaurarConfiguracoes(), 'Configurações restauradas para o padrão.')
              },
            })
          }
        >
          Restaurar configurações padrão
        </button>
      </section>
      <Confirmacao pedido={pedido} aoFechar={() => setPedido(null)} />
    </div>
  )
}
