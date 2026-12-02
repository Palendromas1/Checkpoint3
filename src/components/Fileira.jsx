import Carrossel from './Carrossel.jsx'

export default function Fileira({ id, titulo, descricao, obras, aoAbrir, vazio }) {
  return (
    <section className="secao prateleira" aria-labelledby={id}>
      <h2 id={id} tabIndex="-1">{titulo}</h2>
      {descricao && <p className="descricao">{descricao}</p>}
      {obras.length === 0 ? <p className="vazio">{vazio}</p> : <Carrossel obras={obras} rotulo={titulo} aoAbrir={aoAbrir} />}
    </section>
  )
}
