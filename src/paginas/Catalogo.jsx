import { useState } from 'react'
import CardObra from '../components/CardObra.jsx'
import Destaque from '../components/Destaque.jsx'
import Fileira from '../components/Fileira.jsx'
import FileirasSobDemanda from '../components/FileirasSobDemanda.jsx'
import Filtros from '../components/Filtros.jsx'
import ModalObra from '../components/ModalObra.jsx'
import { usePlataforma } from '../contexto/contexto.js'
import { aplicarFiltros, chipsDe, FILTROS_VAZIOS } from '../dados/filtros.js'
import { montarRecomendacoes, montarSecoes } from '../dados/secoes.js'
import { fecharComEsc } from '../hooks/useAcessibilidade.js'

const PASSO = 24

const ordens = [
  { valor: 'autor', texto: 'Autor', comparar: (a, b) => a.autor.localeCompare(b.autor) },
  { valor: 'ano', texto: 'Ano', comparar: (a, b) => a.ano - b.ano },
  { valor: 'genero', texto: 'Gênero', comparar: (a, b) => a.genero.localeCompare(b.genero) },
  { valor: 'avaliacao', texto: 'Avaliação' },
  { valor: 'padrao', texto: 'Tudo', comparar: () => 0 },
]

function irPara(id) {
  const titulo = document.getElementById(id)
  titulo.focus({ preventScroll: true })
  titulo.scrollIntoView({ block: 'start' })
}

function Resultados({ filtros, aoLimpar, aoAbrir }) {
  const { obras, completos, mediaDe } = usePlataforma()
  const [ordem, setOrdem] = useState('padrao')
  const [limite, setLimite] = useState(PASSO)

  const comparar =
    ordem === 'avaliacao' ? (a, b) => mediaDe(b.id).media - mediaDe(a.id).media : ordens.find((item) => item.valor === ordem).comparar
  const lista = aplicarFiltros(obras.toSorted(comparar), filtros, { completos, mediaDe })

  return (
    <section className="secao" aria-labelledby="titulo-catalogo">
      <h2 id="titulo-catalogo" tabIndex="-1">Catálogo ({lista.length} de {obras.length})</h2>
      <div className="filtros bloco" role="group" aria-label="Ordenar obras por">
        <span aria-hidden="true">Ordenar por:</span>
        {ordens.map((item) => (
          <button
            key={item.valor}
            type="button"
            className="botao secundario pequeno"
            aria-pressed={ordem === item.valor}
            onClick={() => setOrdem(item.valor)}
          >
            {item.texto}
          </button>
        ))}
      </div>
      {lista.length === 0 ? (
        <>
          <p className="vazio">Nenhuma obra atende a todos os filtros escolhidos.</p>
          <button type="button" className="botao secundario" onClick={aoLimpar}>Limpar filtros</button>
        </>
      ) : (
        <ul className="grade">
          {lista.slice(0, limite).map((obra, indice) => (
            <li key={obra.id}>
              <CardObra obra={obra} completo={completos.includes(obra.id)} aoAbrir={aoAbrir} prioridade={indice < 2} />
            </li>
          ))}
        </ul>
      )}
      {lista.length > limite && (
        <p className="mais">
          <button type="button" className="botao secundario" onClick={() => setLimite(limite + PASSO)}>
            Mostrar mais ({lista.length - limite} restantes)
          </button>
        </p>
      )}
    </section>
  )
}

function Descobrir({ aoAbrir }) {
  const { obras, completos, dados, mediaDe } = usePlataforma()
  const feitas = obras.filter((obra) => completos.includes(obra.id))
  const recomendacoes = montarRecomendacoes(obras, completos)
  const secoes = [...recomendacoes, ...montarSecoes(obras, dados, mediaDe)]
  const fileira = (secao) => (
    <Fileira key={secao.id} id={`titulo-${secao.id}`} titulo={secao.titulo} descricao={secao.descricao} obras={secao.obras} aoAbrir={aoAbrir} />
  )

  return (
    <>
      {feitas.length > 0 ? (
        <Fileira id="titulo-feitos" titulo="Suas concluídas" descricao="O que você já concluiu." obras={feitas} aoAbrir={aoAbrir} />
      ) : (
        <p className="secao dica">Marque uma obra como concluída para ver aqui sua lista e receber recomendações.</p>
      )}
      <FileirasSobDemanda secoes={secoes}>{fileira}</FileirasSobDemanda>
    </>
  )
}

function Pagina({ completo }) {
  const [filtros, setFiltros] = useState(FILTROS_VAZIOS)
  const [filtrosAbertos, setFiltrosAbertos] = useState(false)
  const [aberta, setAberta] = useState(null)
  const { obras, completos, mediaDe } = usePlataforma()
  const ativos = chipsDe(filtros).length
  const encontradas = ativos > 0 ? aplicarFiltros(obras, filtros, { completos, mediaDe }).length : 0
  const mostrarResultados = completo || ativos > 0

  return (
    <>
      {completo ? (
        <h1 className="titulo-pagina">Catálogo completo</h1>
      ) : (
        <Destaque aoExplorar={() => irPara('inicio-descobrir')} />
      )}

      <div className="barra" id="inicio-descobrir" tabIndex="-1">
        <nav className="abas" aria-label="Modo de exibição">
          <a href="#/" aria-current={completo ? undefined : 'page'}>Descobrir</a>
          <a href="#/catalogo" aria-current={completo ? 'page' : undefined}>Catálogo completo</a>
        </nav>
        <a className="botao" href="#/obras/nova">Cadastrar obra</a>
      </div>

      <details className="filtros-painel secao" open={filtrosAbertos} onToggle={(e) => setFiltrosAbertos(e.currentTarget.open)} onKeyDown={fecharComEsc}>
        <summary>
          Pesquisa e filtros{ativos > 0 && ` (${ativos} ${ativos === 1 ? 'ativo' : 'ativos'})`}
        </summary>
        {filtrosAbertos && <Filtros filtros={filtros} aoMudar={setFiltros} obras={obras} />}
      </details>

      <p className="oculto" role="status">{ativos > 0 ? `${encontradas} obras encontradas` : ''}</p>

      {mostrarResultados ? (
        <Resultados filtros={filtros} aoLimpar={() => setFiltros(FILTROS_VAZIOS)} aoAbrir={setAberta} />
      ) : (
        <Descobrir aoAbrir={setAberta} />
      )}

      {aberta && <ModalObra obra={aberta} aoFechar={() => setAberta(null)} />}
    </>
  )
}

export default function Catalogo() {
  return <Pagina />
}

export function CatalogoCompleto() {
  return <Pagina completo />
}
