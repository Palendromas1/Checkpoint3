import { useState } from 'react'
import Capa from '../components/Capa.jsx'
import { usePlataforma } from '../contexto/contexto.js'
import { nomesDePapel, papel } from '../dados/permissoes.js'

const filtros = [
  { valor: 'todas', texto: 'Todas', aceita: () => true },
  { valor: 'minhas', texto: 'Participo', aceita: (p) => ['admin', 'moderador', 'membro'].includes(p) },
  { valor: 'administro', texto: 'Administro', aceita: (p) => p === 'admin' },
]

export default function Comunidades() {
  const { dados, obras } = usePlataforma()
  const [filtro, setFiltro] = useState('todas')
  const [busca, setBusca] = useState('')
  const aceita = filtros.find((item) => item.valor === filtro).aceita
  const lista = dados.comunidades.filter(
    (c) => aceita(papel(c, dados.usuarioAtual)) && c.nome.toLowerCase().includes(busca.trim().toLowerCase()),
  )

  return (
    <>
      <h1 className="titulo-pagina">Comunidades</h1>
      <div className="barra">
        <div className="filtros" role="group" aria-label="Filtrar comunidades">
          {filtros.map((item) => (
            <button
              key={item.valor}
              type="button"
              className="botao secundario"
              aria-pressed={filtro === item.valor}
              onClick={() => setFiltro(item.valor)}
            >
              {item.texto}
            </button>
          ))}
        </div>
        <a className="botao" href="#/comunidades/nova">Criar comunidade</a>
      </div>
      <div className="secao campo">
        <label htmlFor="busca-comunidade">Buscar comunidade</label>
        <input id="busca-comunidade" type="search" value={busca} onChange={(e) => setBusca(e.target.value)} />
      </div>
      <p className="oculto" role="status">{lista.length} comunidades exibidas</p>
      {lista.length === 0 && <p className="secao vazio">Nenhuma comunidade encontrada.</p>}
      <ul className="grade secao">
        {lista.map((comunidade, indice) => {
          const obra = obras.find((item) => item.id === comunidade.obraId)
          return (
            <li key={comunidade.id}>
              <a className="card" href={`#/comunidades/${comunidade.id}`}>
                <Capa prioridade={indice < 4} obra={obra || { tipo: 'Série', titulo: comunidade.nome, imagem: '', icone: '💬', semCapa: true }} />
                <span className="card-rodape">
                  <strong>{comunidade.nome}</strong>
                  <small>{comunidade.membros.length} membros</small>
                  <small>
                    {dados.topicos.filter((t) => t.comunidadeId === comunidade.id).length} tópicos ·{' '}
                    {nomesDePapel[papel(comunidade, dados.usuarioAtual)]}
                  </small>
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </>
  )
}
