export const FORMATOS = ['image/jpeg', 'image/png', 'image/webp']
export const TAMANHO_MAXIMO = 5 * 1024 * 1024
const LADO = 256

export function validarArquivo(arquivo) {
  if (!FORMATOS.includes(arquivo.type)) return 'Formato não aceito. Escolha uma imagem JPG, PNG ou WebP.'
  if (arquivo.size > TAMANHO_MAXIMO) return 'A imagem é grande demais. O limite é de 5 MB.'
  return ''
}

export async function prepararFoto(arquivo, largura = LADO, altura = LADO) {
  const endereco = URL.createObjectURL(arquivo)
  try {
    const imagem = new Image()
    imagem.src = endereco
    await imagem.decode()
    const escala = Math.min(imagem.naturalWidth / largura, imagem.naturalHeight / altura)
    const corteL = largura * escala
    const corteA = altura * escala
    const tela = document.createElement('canvas')
    tela.width = largura
    tela.height = altura
    const contexto = tela.getContext('2d')
    contexto.fillStyle = '#ffffff'
    contexto.fillRect(0, 0, largura, altura)
    contexto.drawImage(
      imagem,
      (imagem.naturalWidth - corteL) / 2,
      (imagem.naturalHeight - corteA) / 2,
      corteL,
      corteA,
      0,
      0,
      largura,
      altura,
    )
    return tela.toDataURL('image/jpeg', 0.85)
  } finally {
    URL.revokeObjectURL(endereco)
  }
}
