import { usePlataforma } from '../contexto/contexto.js'
import { salvarObra } from '../dados/acoes.js'
import { decodificarLista, obraCorrespondente } from '../dados/compartilhamento.js'
import { criarLista, novoIdDeLista } from '../dados/listas.js'
import { infoDoTipo, TIPOS } from '../dados/tipos.js'
import Capa from '../components/Capa.jsx'
import Aviso from './Aviso.jsx'

export default function ListaCompartilhada({ codigo }) {
  const { obras, executar } = usePlataforma()
  const recebida = decodificarLista(codigo)

  if (!recebida) return <Aviso titulo="Link inválido" texto="Este link de lista está incompleto ou foi alterado." />

  const itens = recebida.itens.filter((item) => TIPOS.includes(item.tipo))

  function salvarCopia() {
    const inicio = Date.now()
    const selecionados = itens.map((item, indice) => {
      const existente = obraCorrespondente(obras, item)
      if (existente) return { obraId: existente.id, nota: item.nota }
      const id = inicio + indice
      executar(
        salvarObra({
          id,
          tipo: item.tipo,
          titulo: item.titulo,
          ano: item.ano,
          autor: item.autor || 'Não informado',
          genero: item.genero || 'Outro',
          descricao: '',
          icone: infoDoTipo[item.tipo].icone,
        }),
      )
      return { obraId: id, nota: item.nota }
    })
    const unicos = selecionados.filter((item, i) => selecionados.findIndex((o) => o.obraId === item.obraId) === i)
    const id = novoIdDeLista()
    executar(criarLista(id, { titulo: recebida.titulo, descricao: recebida.descricao, visibilidade: 'privada' }, unicos), 'Cópia salva nas suas listas.')
    window.location.hash = `/listas/${id}`
  }

  return (
    <div className="estreito">
      <h1>{recebida.titulo}</h1>
      <p className="alerta-info">Lista recebida por link: é uma cópia e não recebe alterações de quem a criou.</p>
      {recebida.descricao && <p>{recebida.descricao}</p>}
      <p className="vazio">Autor informado no link: {recebida.autor || 'não informado'} · {itens.length} obras</p>
      <div className="acoes bloco">
        <button type="button" className="botao" onClick={salvarCopia}>Salvar cópia nas minhas listas</button>
        <a className="botao secundario" href="#/listas">Ver listas</a>
      </div>
      <ol className="sequencia">
        {itens.map((item, indice) => {
          const obra = obraCorrespondente(obras, item)
          return (
            <li className="item-lista" key={`${item.tipo}-${item.titulo}-${indice}`}>
              <span className="posicao" aria-hidden="true">{indice + 1}</span>
              <span className="miniatura"><Capa obra={obra || { ...item, imagem: '' }} /></span>
              <div className="item-lista-corpo">
                <h2>{item.titulo}</h2>
                <p className="autoria">{item.tipo} · {item.ano || 'ano não informado'} · {item.autor}</p>
                {item.nota && <p className="nota">{item.nota}</p>}
                {!obra && <p className="vazio">Esta obra ainda não está no seu catálogo; ela será adicionada ao salvar.</p>}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
