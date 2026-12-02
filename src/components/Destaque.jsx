export default function Destaque({ aoExplorar }) {
  return (
    <div className="destaque">
      <div className="destaque-conteudo">
        <p className="destaque-selo">EM DESTAQUE</p>
        <h1>
          DESCUBRA <br />
          SEU PRÓXIMO <br />
          <span>UNIVERSO</span>
        </h1>
        <p>Histórias, mundos e personagens para explorar. Encontre sua próxima obra favorita.</p>
        <button type="button" className="botao" onClick={aoExplorar}>Explorar catálogo</button>
      </div>
      <div className="destaque-arte" aria-hidden="true">
        <span className="arte-lua"></span>
        <span className="arte-montanha montanha-um"></span>
        <span className="arte-montanha montanha-dois"></span>
      </div>
    </div>
  )
}
