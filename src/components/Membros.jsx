import { useState } from 'react'
import { usePlataforma } from '../contexto/contexto.js'
import { adicionarModerador, banir, desbanir, removerModerador } from '../dados/acoes.js'
import { amigosDe, nomesDePapel, papel, podeBanir, podeModerar } from '../dados/permissoes.js'
import ListaPaginada from './ListaPaginada.jsx'

const ordem = { admin: 0, moderador: 1, membro: 2 }

export default function Membros({ comunidade, pedir }) {
  const { dados, executar, nomeDe } = usePlataforma()
  const [amigoEscolhido, setAmigoEscolhido] = useState('')
  const eu = dados.usuarioAtual
  const souAdmin = comunidade.adminId === eu

  const membros = comunidade.membros
    .map((id) => ({ id, nome: nomeDe(id), papel: papel(comunidade, id) }))
    .sort((a, b) => ordem[a.papel] - ordem[b.papel] || a.nome.localeCompare(b.nome))
  const candidatos = amigosDe(dados, eu).filter(
    (amigo) => !comunidade.moderadores.includes(amigo.id) && !comunidade.banidos.includes(amigo.id),
  )
  const escolhido = candidatos.find((amigo) => amigo.id === amigoEscolhido)

  return (
    <section aria-labelledby="titulo-membros">
      <h2 id="titulo-membros">Membros ({comunidade.membros.length})</h2>

      {souAdmin && (
        <div className="campo">
          <label htmlFor="novo-moderador">Adicionar um amigo como moderador</label>
          <div className="linha">
            <select id="novo-moderador" value={amigoEscolhido} onChange={(e) => setAmigoEscolhido(e.target.value)}>
              <option value="">{candidatos.length ? 'Escolha um amigo' : 'Nenhum amigo disponível'}</option>
              {candidatos.map((amigo) => (
                <option key={amigo.id} value={amigo.id}>{amigo.nome}</option>
              ))}
            </select>
            <button
              type="button"
              className="botao"
              disabled={!escolhido}
              onClick={() => {
                executar(adicionarModerador(comunidade.id, escolhido.id), `${escolhido.nome} agora é moderador.`)
                setAmigoEscolhido('')
              }}
            >
              Adicionar
            </button>
          </div>
        </div>
      )}

      <ListaPaginada itens={membros} rotuloBusca="Buscar membro" vazio="Nenhum membro encontrado.">
        {(membro) => (
          <li key={membro.id}>
            <span>
              <a href={`#/usuarios/${membro.id}`}><strong>{membro.nome}</strong></a>
              {membro.id === eu && ' (você)'}
              <small>{nomesDePapel[membro.papel]}</small>
            </span>
            <span className="acoes">
              {souAdmin && membro.papel === 'moderador' && (
                <button
                  type="button"
                  className="botao secundario pequeno"
                  onClick={() =>
                    executar(removerModerador(comunidade.id, membro.id), `${membro.nome} não é mais moderador.`)
                  }
                >
                  Remover moderação<span className="oculto"> de {membro.nome}</span>
                </button>
              )}
              {podeBanir(comunidade, eu, membro.id) && (
                <button
                  type="button"
                  className="botao perigo pequeno"
                  onClick={() =>
                    pedir({
                      texto: `Banir ${membro.nome}? A pessoa sai da comunidade e não poderá voltar até ser desbanida.`,
                      botao: 'Banir',
                      confirmar: () => executar(banir(comunidade.id, membro.id), `${membro.nome} foi banido.`),
                    })
                  }
                >
                  Banir<span className="oculto"> {membro.nome}</span>
                </button>
              )}
            </span>
          </li>
        )}
      </ListaPaginada>

      {podeModerar(comunidade, eu) && (
        <>
          <h3>Banidos ({comunidade.banidos.length})</h3>
          {comunidade.banidos.length === 0 && <p className="vazio">Ninguém está banido.</p>}
          <ul className="pessoas">
            {comunidade.banidos.map((id) => (
              <li key={id}>
                <strong>{nomeDe(id)}</strong>
                <button
                  type="button"
                  className="botao secundario pequeno"
                  onClick={() => executar(desbanir(comunidade.id, id), `${nomeDe(id)} foi desbanido.`)}
                >
                  Desbanir<span className="oculto"> {nomeDe(id)}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
