export default function Aviso({ titulo, texto }) {
  return (
    <div className="secao">
      <h1 className="titulo-solto">{titulo}</h1>
      <p className="vazio">{texto}</p>
      <p>
        <a className="botao" href="#/">Voltar ao catálogo</a>
      </p>
    </div>
  )
}
