import { useState } from 'react'
import { usePlataforma } from '../contexto/contexto.js'

const PASSO = 8

export default function Historico({ itens }) {
  const { dados, obras, nomeDe } = usePlataforma()
  const [limite, setLimite] = useState(PASSO)
  const obra = (id) => obras.find((item) => item.id === id)?.titulo || 'uma obra removida'
  const comunidade = (id) => dados.comunidades.find((item) => item.id === id)?.nome || 'uma comunidade removida'

  const frases = {
    concluiu: (i) => `Concluiu ${obra(i.obraId)}`,
    favoritou: (i) => `Favoritou ${obra(i.obraId)}`,
    avaliou: (i) => `Avaliou ${obra(i.obraId)} com ${i.nota} ★`,
    cadastrou: (i) => `Cadastrou ${obra(i.obraId)}`,
    entrou: (i) => `Entrou em ${comunidade(i.comunidadeId)}`,
    criou: (i) => `Criou a comunidade ${comunidade(i.comunidadeId)}`,
    amizade: (i) => `Adicionou ${nomeDe(i.alvoId)} como amigo`,
    foto: () => 'Atualizou a foto de perfil',
    listou: (i) => `Criou a lista "${dados.listas.find((l) => l.id === i.listaId)?.titulo || 'removida'}"`,
    topico: (i) => `Criou o tópico "${i.titulo}" em ${comunidade(i.comunidadeId)}`,
    comentario: (i) => `Comentou em "${i.titulo}" em ${comunidade(i.comunidadeId)}`,
  }

  if (itens.length === 0) return <p className="vazio">Nenhuma atividade para mostrar.</p>

  return (
    <>
      <ol className="historico">
        {itens.slice(0, limite).map((item) => (
          <li key={item.id}>
            <span>{frases[item.tipo]?.(item)}</span>
            <time dateTime={item.data}>{new Date(item.data).toLocaleDateString('pt-BR')}</time>
          </li>
        ))}
      </ol>
      {itens.length > limite && (
        <button type="button" className="botao secundario pequeno" onClick={() => setLimite(limite + PASSO)}>
          Ver mais atividades ({itens.length - limite})
        </button>
      )}
    </>
  )
}
