const CHAVE_CACHE = 'capas'

const generosEmPortugues = {
  'Science-Fiction': 'Ficção Científica',
  Thriller: 'Suspense',
  Mystery: 'Suspense',
  Crime: 'Suspense',
  Drama: 'Drama',
  Fantasy: 'Fantasia',
  Romance: 'Romance',
  Action: 'Ação',
  Adventure: 'Aventura',
  Comedy: 'Comédia',
  Horror: 'Terror',
}

const idiomas = {
  English: 'Inglês',
  German: 'Alemão',
  Korean: 'Coreano',
  Spanish: 'Espanhol',
  French: 'Francês',
  Japanese: 'Japonês',
  Portuguese: 'Português',
  Italian: 'Italiano',
}

const paises = {
  'United States': 'EUA',
  'United Kingdom': 'Reino Unido',
  Germany: 'Alemanha',
  Spain: 'Espanha',
  Brazil: 'Brasil',
  France: 'França',
  Japan: 'Japão',
  'South Korea': 'Coreia do Sul',
  Italy: 'Itália',
  Canada: 'Canadá',
}

async function pedirJson(url, signal) {
  const resposta = await fetch(url, { signal })
  if (!resposta.ok) throw new Error(`Erro ${resposta.status}`)
  return resposta.json()
}

async function buscarSeries(termo, signal) {
  const dados = await pedirJson(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(termo)}`, signal)
  return dados.slice(0, 6).map(({ show }) => ({
    chave: `tv-${show.id}`,
    titulo: show.name,
    autor: '',
    ano: show.premiered ? Number(show.premiered.slice(0, 4)) : '',
    genero: show.genres.map((g) => generosEmPortugues[g]).find(Boolean) || 'Outro',
    descricao: (show.summary || '').replace(/<[^>]*>/g, '').slice(0, 400),
    idioma: idiomas[show.language] || '',
    pais: paises[show.network?.country?.name || show.webChannel?.country?.name] || '',
    duracao: show.averageRuntime ? `cerca de ${show.averageRuntime} min por episódio` : '',
    imagem: show.image?.medium || '',
  }))
}

async function buscarLivros(termo, signal) {
  const campos = 'key,title,author_name,first_publish_year,cover_i,number_of_pages_median'
  const dados = await pedirJson(
    `https://openlibrary.org/search.json?title=${encodeURIComponent(termo)}&limit=6&fields=${campos}`,
    signal,
  )
  return dados.docs.map((livro) => ({
    chave: livro.key,
    titulo: livro.title,
    autor: livro.author_name?.[0] || '',
    ano: livro.first_publish_year || '',
    genero: 'Outro',
    descricao: '',
    duracao: livro.number_of_pages_median ? `cerca de ${livro.number_of_pages_median} páginas` : '',
    imagem: livro.cover_i ? `https://covers.openlibrary.org/b/id/${livro.cover_i}-M.jpg` : '',
  }))
}

async function buscarNaWikipedia(consulta, signal) {
  const parametros = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    generator: 'search',
    gsrsearch: consulta,
    gsrlimit: '8',
    prop: 'pageimages|extracts',
    piprop: 'thumbnail',
    pithumbsize: '330',
    pilicense: 'any',
    exintro: '1',
    explaintext: '1',
    exlimit: '8',
  })
  const dados = await pedirJson(`https://pt.wikipedia.org/w/api.php?${parametros}`, signal)
  return Object.values(dados.query?.pages || {}).sort((a, b) => a.index - b.index)
}

async function buscarFilmes(termo, signal) {
  const paginas = await buscarNaWikipedia(`${termo} filme`, signal)
  return paginas
    .filter((pagina) => /\bfilme\b/i.test(pagina.extract || ''))
    .slice(0, 6)
    .map((pagina) => ({
      chave: `wiki-${pagina.pageid}`,
      titulo: pagina.title.replace(/\s*\(.*\)$/, ''),
      autor: '',
      ano: Number(pagina.extract.match(/\b(19|20)\d{2}\b/)?.[0]) || '',
      genero: 'Outro',
      descricao: pagina.extract.slice(0, 400),
      imagem: pagina.thumbnail?.source || '',
    }))
}

const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']

function lerData(texto) {
  const achado = texto.match(new RegExp(`(\\d{1,2})º? de (${meses.join('|')}) de ((?:19|20)\\d{2})`, 'i'))
  if (!achado) return ''
  const [, dia, mes, ano] = achado
  return `${ano}-${String(meses.indexOf(mes.toLowerCase()) + 1).padStart(2, '0')}-${dia.padStart(2, '0')}`
}

const empresa = (texto, verbo) =>
  texto.match(new RegExp(`${verbo}[oa] (?:pela|pelo|por) (?:empresa |estúdio )?([A-Z0-9][\\w .:'&-]*?)(?= e |,|\\.| em | para )`))?.[1]?.trim() || ''

async function buscarJogos(termo, signal) {
  const paginas = await buscarNaWikipedia(`${termo} jogo eletrônico`, signal)
  return paginas
    .filter((pagina) => /\b(jogo eletrônico|videojogo|jogo digital|jogo de vídeo)/i.test(pagina.extract || ''))
    .slice(0, 6)
    .map((pagina) => {
      const texto = pagina.extract
      const dataLancamento = lerData(texto)
      return {
        chave: `wiki-${pagina.pageid}`,
        titulo: pagina.title.replace(/\s*\(.*\)$/, ''),
        autor: empresa(texto, 'desenvolvid'),
        publicadora: empresa(texto, 'publicad'),
        dataLancamento,
        ano: Number(dataLancamento.slice(0, 4)) || Number(texto.match(/\b(19|20)\d{2}\b/)?.[0]) || '',
        genero: 'Outro',
        descricao: texto.slice(0, 400),
        imagem: pagina.thumbnail?.source || '',
      }
    })
}

const buscadores = { Série: buscarSeries, Livro: buscarLivros, Filme: buscarFilmes, Jogo: buscarJogos }

export const buscarObras = (tipo, termo, signal) => buscadores[tipo](termo, signal)

const normalizar = (texto) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()

function lerCache() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_CACHE)) || {}
  } catch {
    return {}
  }
}

const emAndamento = new Map()

export const chaveDaCapa = (obra) => `${obra.tipo}|${normalizar(obra.busca || obra.titulo)}`

export const capaEmCache = (chave) => lerCache()[chave]

export function procurarCapa(obra) {
  const chave = chaveDaCapa(obra)
  if (!emAndamento.has(chave)) {
    const termo = obra.busca || obra.titulo
    const pedido = buscarObras(obra.tipo, termo)
      .then((resultados) => {
        const alvo = normalizar(termo)
        const comImagem = resultados.filter((item) => item.imagem)
        const achado =
          comImagem.find((item) => normalizar(item.titulo) === alvo) ||
          comImagem.find((item) => normalizar(item.titulo).startsWith(alvo))
        const url = achado?.imagem || ''
        try {
          localStorage.setItem(CHAVE_CACHE, JSON.stringify({ ...lerCache(), [chave]: url }))
        } catch {
          console.warn('Não foi possível guardar a capa.')
        }
        return url
      })
      .catch(() => '')
      .finally(() => emAndamento.delete(chave))
    emAndamento.set(chave, pedido)
  }
  return emAndamento.get(chave)
}
