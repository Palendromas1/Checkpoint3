export const EVENTO_FALHA = 'falha-ao-salvar'

export const avisarFalhaAoSalvar = () => window.dispatchEvent(new Event(EVENTO_FALHA))
