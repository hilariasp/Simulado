import pdfplumber
import re
import json

def extrair_questoes_pdf(caminho_pdf):
    texto_completo = ""
    with pdfplumber.open(caminho_pdf) as pdf:
        for pagina in pdf.pages:
            # Extrai o texto de cada página
            texto = pagina.extract_text()
            if texto:
                texto_completo += texto + "\n"

    questoes_formatadas = []
    
    # Divide o texto inteiro pelos blocos de questões (ex: "1ª QUESTÃO", "2ª QUESTÃO")
    blocos = re.split(r'\d+ª QUESTÃO', texto_completo)
    
    for bloco in blocos[1:]: # Ignora o cabeçalho antes da 1ª questão
        try:
            # 1. Extrair Enunciado (Tudo entre "Enunciado:" e "Alternativas:")
            enunciado_match = re.search(r'Enunciado:(.*?)(?=Alternativas:)', bloco, re.DOTALL)
            enunciado = enunciado_match.group(1).strip() if enunciado_match else ""

            # 2. Extrair Alternativas e a Resposta Correta
            opcoes = []
            resposta_correta_index = -1
            
            # Pega o bloco de alternativas (entre "Alternativas:" e "Resposta comentada:")
            alt_bloco_match = re.search(r'Alternativas:(.*?)(?=Resposta comentada:)', bloco, re.DOTALL)
            if alt_bloco_match:
                alt_bloco = alt_bloco_match.group(1)
                
                # Encontra todas as alternativas pelo padrão "(alternativa X)"
                padrao_alternativa = re.compile(r'\(alternativa [A-E]\)(.*?)(?=\(alternativa [A-E]\)|$)', re.DOTALL)
                matches_opcoes = list(padrao_alternativa.finditer(alt_bloco))
                
                for i, match in enumerate(matches_opcoes):
                    texto_opcao = match.group(0).strip()
                    # Verifica se tem a tag (CORRETA)
                    if "(CORRETA)" in texto_opcao:
                        resposta_correta_index = i
                        # Limpa a tag do texto para não aparecer no site
                        texto_opcao = texto_opcao.replace("(CORRETA)", "").strip()
                    
                    # Remove o prefixo "(alternativa X)" para ficar limpo
                    texto_limpo = re.sub(r'^\(alternativa [A-E]\)', '', texto_opcao).strip()
                    opcoes.append(texto_limpo)

            # 3. Extrair a Explicação (Tudo depois de "Resposta comentada:")
            explicacao_match = re.search(r'Resposta comentada:(.*)', bloco, re.DOTALL)
            explicacao = explicacao_match.group(1).strip() if explicacao_match else ""

            # Monta o dicionário no formato que o JavaScript espera
            if enunciado and opcoes:
                questoes_formatadas.append({
                    "enunciado": enunciado.replace('\n', '<br>'),
                    "opcoes": opcoes,
                    "respostaCorretaIndex": resposta_correta_index,
                    "explicacao": explicacao.replace('\n', '<br>')
                })
        except Exception as e:
            print(f"Erro ao processar um bloco de questão: {e}")

    return questoes_formatadas

# Executando o script
arquivo_pdf = 'HAM 1 - (2025.1).pdf' # Coloque o nome do seu arquivo aqui
dados_extraidos = extrair_questoes_pdf(arquivo_pdf)

# Salva o resultado em um arquivo JSON
with open('questoes_extraidas.json', 'w', encoding='utf-8') as f:
    json.dump(dados_extraidos, f, ensure_ascii=False, indent=4)

print(f"Sucesso! {len(dados_extraidos)} questões extraídas e salvas em questoes_extraidas.json")