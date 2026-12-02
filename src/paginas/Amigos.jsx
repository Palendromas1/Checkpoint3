import { useState } from 'react'
import Confirmacao from '../components/Confirmacao.jsx'
import ListaPaginada from '../components/ListaPaginada.jsx'
import { usePlataforma } from '../contexto/contexto.js'
import { adicionarAmigo, removerAmigo } from '../dados/acoes.js'
import { amigosDe } from '../dados/permissoes.js'

export default function Amigos() {
  const { dados, executar, configDe } = usePlataforma()
  const [pedido, setPedido] = useState(null)
  const amigos = amigosDe(dados, dados.usuarioAtual)
  const idsDeAmigos = new Set(amigos.map((amigo) => amigo.id))
  const outros = dados.usuarios.filter((u) => u.id !== dados.usuarioAtual && !idsDeAmigos.has(u.id))
  const comunidadesDe = (id) => dados.comunidades.filter((c) => c.membros.includes(id)).length

  const linha = (pessoa, acao) => (
    <li key={pessoa.id}>
      <span>
        <a href={`#/usuarios/${pessoa.id}`}><strong>{pessoa.nome}</strong></a>
        <small>{pessoa.bio}</small>
        <small>{comunidadesDe(pessoa.id)} comunidades</small>
      </span>
      {acao}
    </li>
  )

  return (
    <div className="estreito">
      <h1>Amigos</h1>
      <section aria-labelledby="titulo-meus">
        <h2 id="titulo-meus">Seus amigos ({amigos.length})</h2>
        <ListaPaginada itens={amigos} rotuloBusca="Buscar entre seus amigos" vazio="Nenhum amigo encontrado.">
          {(pessoa) =>
            linha(
              pessoa,
              <button
                type="button"
                className="botao perigo pequeno"
                onClick={() =>
                  setPedido({
                    texto: `Remover ${pessoa.nome} dos seus amigos?`,
                    botao: 'Remover',
                    confirmar: () => executar(removerAmigo(pessoa.id), `${pessoa.nome} foi removido.`),
                  })
                }
              >
                Remover<span className="oculto"> {pessoa.nome}</span>
              </button>,
            )
          }
        </ListaPaginada>
      </section>
      <section aria-labelledby="titulo-pessoas">
        <h2 id="titulo-pessoas">Encontrar pessoas</h2>
        <ListaPaginada itens={outros} rotuloBusca="Buscar pessoas" vazio="Ninguém encontrado.">
          {(pessoa) =>
            linha(
              pessoa,
              configDe(pessoa.id).privacidade.aceitarAmizades ? (
                <button
                  type="button"
                  className="botao pequeno"
                  onClick={() => executar(adicionarAmigo(pessoa.id), `${pessoa.nome} agora é seu amigo.`)}
                >
                  Adicionar<span className="oculto"> {pessoa.nome}</span>
                </button>
              ) : (
                <small>Não aceita novos amigos</small>
              ),
            )
          }
        </ListaPaginada>
      </section>
      <Confirmacao pedido={pedido} aoFechar={() => setPedido(null)} />
    </div>
  )
}
