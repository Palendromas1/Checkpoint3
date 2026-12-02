const MAXIMO_DE_ITENS = 100

const paraBase64 = (texto) =>
  btoa(Array.from(new TextEncoder().encode(texto), (byte) => String.fromCharCode(byte)).join(''))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')

const deBase64 = (codigo) =>
  new TextDecoder().decode(
    Uint8Array.from(atob(codigo.replaceAll('-', '+').replaceAll('_', '/')), (letra) => letra.charCodeAt(0)),
  )

export function codificarLista(lista, autor, obras) {
  const porId = new Map(obras.map((obra) => [obra.id, obra]))
  const itens = lista.itens.flatMap(({ obraId, nota }) => {
    const obra = porId.get(obraId)
    return obra ? [[obra.tipo, obra.titulo, obra.ano, obra.autor, obra.genero, nota]] : []
  })
  return paraBase64(JSON.stringify({ v: 1, t: lista.titulo, d: lista.descricao, a: autor, i: itens }))
}

export function decodificarLista(codigo) {
  try {
    const dados = JSON.parse(deBase64(codigo))
    const texto = (valor, limite) => (typeof valor === 'string' ? valor.slice(0, limite) : '')
    if (dados?.v !== 1 || !texto(dados.t, 80) || !Array.isArray(dados.i)) return null
    return {
      titulo: texto(dados.t, 80),
      descricao: texto(dados.d, 300),
      autor: texto(dados.a, 50),
      itens: dados.i
        .slice(0, MAXIMO_DE_ITENS)
        .filter((item) => Array.isArray(item) && texto(item[0], 10) && texto(item[1], 100))
        .map(([tipo, titulo, ano, autor, genero, nota]) => ({
          tipo: texto(tipo, 10),
          titulo: texto(titulo, 100),
          ano: Number(ano) || 0,
          autor: texto(autor, 80),
          genero: texto(genero, 40),
          nota: texto(nota, 300),
        })),
    }
  } catch {
    return null
  }
}

export const obraCorrespondente = (obras, item) =>
  obras.find((obra) => obra.tipo === item.tipo && obra.titulo.toLowerCase() === item.titulo.toLowerCase())
