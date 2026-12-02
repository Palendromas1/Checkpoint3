import { usePlataforma } from '../contexto/contexto.js'

export default function Autoria({ autorId, data }) {
  const { nomeDe } = usePlataforma()

  return (
    <p className="autoria">
      <a href={`#/usuarios/${autorId}`}>{nomeDe(autorId)}</a> · <time dateTime={data}>{new Date(data).toLocaleDateString('pt-BR')}</time>
    </p>
  )
}
