import { useState } from 'react'
import { GradeDeListas } from '../components/CardLista.jsx'
import { usePlataforma } from '../contexto/contexto.js'
import { listasPopulares, listasRecomendadas, listasVisiveis } from '../dados/listas.js'

const abas = [
  ['descobrir', 'Descobrir'],
  ['minhas', 'Minhas'],
  ['salvas', 'Salvas'],
  ['favoritas', 'Favoritas'],
  ['recebidas', 'Compartilhadas comigo'],
]

export default function Listas() {
  const { dados, obras, completos, nomeDe } = usePlataforma()
  const [aba, setAba] = useState('descobrir')
  const [busca, setBusca] = useState('')
  const eu = dados.usuarioAtual
  const visiveis = listasVisiveis(dados)
  const termo = busca.trim().toLowerCase()
  const combina = (lista) => `${lista.titulo} ${nomeDe(lista.donoId)}`.toLowerCase().includes(termo)
  const filtros = {
    minhas: (l) => l.donoId === eu,
    salvas: (l) => (dados.listasSalvas[eu] || []).includes(l.id),
    favoritas: (l) => (dados.listasFavoritas[eu] || []).includes(l.id),
    recebidas: (l) => l.compartilhadaCom.includes(eu),
  }
  const vazios = {
    minhas: 'Você ainda não criou listas.',
    salvas: 'Você ainda não salvou listas de outras pessoas.',
    favoritas: 'Você ainda não favoritou listas.',
    recebidas: 'Ninguém compartilhou uma lista com você.',
  }
  const todas = visiveis.filter((l) => l.visibilidade === 'publica' && combina(l))

  const bloco = (id, titulo, descricao, listas, vazio) => (
    <section aria-labelledby={id}>
      <h2 id={id}>{titulo}</h2>
      {descricao && <p className="descricao bloco">{descricao}</p>}
      <GradeDeListas listas={listas} vazio={vazio} />
    </section>
  )

  return (
    <div className="largo">
      <div className="cabecalho-pagina">
        <h1>Listas</h1>
        <a className="botao" href="#/listas/nova">Criar lista</a>
      </div>
      <p className="vazio">Sequências recomendadas de filmes, séries, livros e jogos.</p>
      <div className="filtros bloco" role="group" aria-label="Quais listas mostrar">
        {abas.map(([valor, texto]) => (
          <button key={valor} type="button" className="botao secundario" aria-pressed={aba === valor} onClick={() => setAba(valor)}>
            {texto}
          </button>
        ))}
      </div>
      <div className="campo">
        <label htmlFor="busca-lista">Buscar por título ou autor</label>
        <input id="busca-lista" type="search" value={busca} autoComplete="off" onChange={(e) => setBusca(e.target.value)} />
      </div>

      {aba === 'descobrir' ? (
        <>
          {!termo && bloco('titulo-populares', 'Listas populares', 'As mais favoritadas e salvas pela comunidade.', listasPopulares(dados), 'Ainda não há listas populares.')}
          {!termo && bloco('titulo-recomendadas', 'Recomendadas para você', 'De amigos ou com gêneros que você já concluiu.', listasRecomendadas(dados, obras, completos), 'Conclua obras ou adicione amigos para receber recomendações.')}
          {bloco('titulo-publicas', termo ? 'Resultados' : 'Todas as listas públicas', '', todas, 'Nenhuma lista encontrada.')}
        </>
      ) : (
        bloco(
          'titulo-aba',
          abas.find(([valor]) => valor === aba)[1],
          '',
          (aba === 'minhas' ? dados.listas : visiveis).filter((l) => filtros[aba](l) && combina(l)),
          vazios[aba],
        )
      )}
    </div>
  )
}
