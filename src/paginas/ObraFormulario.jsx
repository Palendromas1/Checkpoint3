import { useEffect, useState } from 'react'
import Capa from '../components/Capa.jsx'
import Formulario from '../components/Formulario.jsx'
import { usePlataforma } from '../contexto/contexto.js'
import { novoIdDeObra, salvarObra } from '../dados/acoes.js'
import { CLASSIFICACOES, infoDoTipo, TIPOS } from '../dados/tipos.js'
import { buscarObras } from '../servicos/capas.js'

const generos = [
  'Ficção Científica', 'Suspense', 'Drama', 'Fantasia', 'Comédia de Terror', 'Ação', 'Romance',
  'Comédia', 'Terror', 'Aventura', 'Crime', 'Animação', 'RPG', 'Plataforma', 'Quebra-cabeça', 'Simulação', 'Outro',
]
const comoOpcoes = (lista) => lista.map((valor) => ({ valor, texto: valor }))
const dividir = (texto) => [...new Set(texto.split(',').map((item) => item.trim()).filter(Boolean))]
const normalizar = (texto) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()

function BuscaAutomatica({ aoEscolher, escolhida }) {
  const [tipo, setTipo] = useState('Série')
  const [termo, setTermo] = useState('')
  const [resposta, setResposta] = useState({ chave: '', itens: [], erro: false })
  const consulta = termo.trim()
  const chave = `${tipo}|${consulta}`
  const ativa = consulta.length >= 3
  const carregando = ativa && resposta.chave !== chave

  useEffect(() => {
    if (!ativa) return undefined
    const controle = new AbortController()
    const espera = setTimeout(() => {
      buscarObras(tipo, consulta, controle.signal)
        .then((itens) => setResposta({ chave: `${tipo}|${consulta}`, itens, erro: false }))
        .catch((erro) => {
          if (erro.name !== 'AbortError') setResposta({ chave: `${tipo}|${consulta}`, itens: [], erro: true })
        })
    }, 600)
    return () => {
      clearTimeout(espera)
      controle.abort()
    }
  }, [tipo, consulta, ativa])

  let estado = 'Digite pelo menos 3 letras para pesquisar automaticamente.'
  if (carregando) estado = 'Pesquisando…'
  else if (ativa && resposta.erro) estado = 'A pesquisa falhou. Verifique a conexão ou preencha os dados manualmente.'
  else if (ativa && resposta.itens.length === 0) estado = 'Obra não encontrada. Preencha os dados manualmente.'
  else if (ativa) estado = `${resposta.itens.length} resultado(s). Escolha um para preencher o formulário.`

  return (
    <section className="formulario" aria-labelledby="titulo-busca">
      <h2 id="titulo-busca">1. Pesquise a obra</h2>
      <div className="campo">
        <label htmlFor="busca-tipo">Tipo</label>
        <select id="busca-tipo" value={tipo} onChange={(e) => setTipo(e.target.value)}>
          {TIPOS.map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      <div className="campo">
        <label htmlFor="busca-termo">Nome da obra</label>
        <input id="busca-termo" type="search" value={termo} autoComplete="off" onChange={(e) => setTermo(e.target.value)} />
      </div>
      <p className="vazio" role="status">{estado}</p>
      {ativa && !carregando && (
        <ul className="resultados">
          {resposta.itens.map((item) => (
            <li key={item.chave}>
              <button
                type="button"
                className="resultado"
                aria-pressed={escolhida === item.chave}
                onClick={() => aoEscolher({ ...item, tipo })}
              >
                <Capa obra={{ ...item, tipo }} />
                <span>
                  <strong>{item.titulo}</strong> {item.ano}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default function ObraFormulario({ obra }) {
  const { executar, obras } = usePlataforma()
  const [sugestao, setSugestao] = useState(null)
  const origem = sugestao || obra || {}
  const base = {
    ...origem,
    temas: Array.isArray(origem.temas) ? origem.temas.join(', ') : '',
    elenco: Array.isArray(origem.elenco) ? origem.elenco.join(', ') : '',
    plataformas: Array.isArray(origem.plataformas) ? origem.plataformas.join(', ') : '',
  }
  const anoAtual = new Date().getFullYear()

  const duplicada = (titulo, valores) =>
    obras.some(
      (item) => item.id !== obra?.id && item.tipo === valores.tipo && normalizar(item.titulo) === normalizar(titulo),
    )
      ? 'Esta obra já está no catálogo.'
      : ''

  const jogo = (valores) => valores.tipo === 'Jogo'
  const outro = (valores) => valores.tipo !== 'Jogo'
  const campos = [
    { nome: 'tipo', rotulo: 'Tipo da obra', opcoes: comoOpcoes(TIPOS) },
    { nome: 'titulo', rotulo: 'Título', minimo: 2, maximo: 100, validar: duplicada },
    { nome: 'autor', rotulo: (v) => (jogo(v) ? 'Desenvolvedora' : 'Autor, diretor ou criador'), minimo: 2, maximo: 80 },
    { nome: 'publicadora', rotulo: 'Publicadora', minimo: 2, maximo: 80, mostrar: jogo },
    { nome: 'dataLancamento', rotulo: 'Data de lançamento', tipo: 'date', mostrar: jogo },
    { nome: 'ano', rotulo: 'Ano de lançamento', tipo: 'number', de: 1000, ate: anoAtual + 2, maximo: 4, mostrar: outro },
    { nome: 'plataformas', rotulo: 'Plataformas (separadas por vírgula)', minimo: 2, maximo: 160, mostrar: jogo },
    {
      nome: 'classificacao',
      rotulo: 'Classificação indicativa',
      opcional: true,
      mostrar: jogo,
      opcoes: [{ valor: '', texto: 'Não informada' }, ...comoOpcoes(CLASSIFICACOES)],
    },
    { nome: 'genero', rotulo: 'Gênero', opcoes: comoOpcoes(generos) },
    { nome: 'temas', rotulo: 'Temas (separados por vírgula)', opcional: true, maximo: 120 },
    { nome: 'pais', rotulo: 'País de origem', opcional: true, maximo: 60 },
    { nome: 'idioma', rotulo: 'Idioma original', opcional: true, maximo: 40, mostrar: outro },
    { nome: 'duracao', rotulo: 'Duração ou número de páginas', opcional: true, maximo: 60, mostrar: outro },
    { nome: 'elenco', rotulo: 'Elenco ou personagens (separados por vírgula)', opcional: true, maximo: 200 },
    { nome: 'descricao', rotulo: 'Sinopse ou descrição', tipo: 'textarea', maximo: 600, opcional: true },
  ]

  function salvar(valores) {
    const mesmaObra = base.titulo === valores.titulo && base.tipo === valores.tipo
    const eJogo = jogo(valores)
    executar(
      salvarObra({
        ...valores,
        temas: dividir(valores.temas),
        elenco: dividir(valores.elenco),
        publicadora: eJogo ? valores.publicadora : '',
        dataLancamento: eJogo ? valores.dataLancamento : '',
        classificacao: eJogo ? valores.classificacao : '',
        plataformas: eJogo ? dividir(valores.plataformas) : [],
        idioma: eJogo ? '' : valores.idioma,
        duracao: eJogo ? '' : valores.duracao,
        id: obra?.id ?? novoIdDeObra(),
        ano: Number(eJogo ? valores.dataLancamento.slice(0, 4) : valores.ano),
        icone: infoDoTipo[valores.tipo].icone,
        imagem: sugestao || mesmaObra ? base.imagem : undefined,
      }),
      obra ? 'Obra atualizada.' : 'Obra cadastrada.',
    )
    window.location.hash = '/minha-lista'
  }

  return (
    <div className="estreito">
      <h1>{obra ? 'Editar obra' : 'Cadastrar obra'}</h1>
      <BuscaAutomatica aoEscolher={setSugestao} escolhida={sugestao?.chave} />
      <h2>2. Confira os dados</h2>
      {sugestao?.tipo === 'Jogo' && (
        <p className="vazio">Complete as plataformas e a classificação indicativa, que a busca não fornece.</p>
      )}
      {sugestao && !sugestao.imagem && <p className="vazio">Este resultado não tem capa. A obra será salva sem imagem.</p>}
      {base.imagem && (
        <div className="previa">
          <Capa obra={base} alt={`Capa de ${base.titulo}`} prioridade />
        </div>
      )}
      <Formulario
        key={sugestao?.chave || 'manual'}
        campos={campos}
        inicial={base}
        botao={obra ? 'Salvar alterações' : 'Cadastrar'}
        aoSalvar={salvar}
        aoCancelar={() => window.history.back()}
      />
    </div>
  )
}
