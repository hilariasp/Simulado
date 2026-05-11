let bancoDeDados = [];
let questoesAtuais = [];
let indiceAtual = 0;

// Seletores das Telas
const menuContainer = document.getElementById('menu-container');
const quizContainer = document.getElementById('quiz-container');
const listaProvas = document.getElementById('lista-provas');
const tituloProva = document.getElementById('titulo-prova');

// Seletores do Quiz
const elQuestionText = document.getElementById('question-text');
const elOptionsList = document.getElementById('options-list');
const elSubmitBtn = document.getElementById('submit-btn');
const elFeedbackContainer = document.getElementById('feedback-container');
const elFeedbackTitle = document.getElementById('feedback-title');
const elExplanationText = document.getElementById('explanation-text');
const elQNumber = document.getElementById('q-number');
const elJumpTo = document.getElementById('jumpTo');
const elBtnPrev = document.getElementById('btn-prev');
const elBtnNext = document.getElementById('btn-next');

// 1. Inicia buscando o banco de dados
async function carregarBanco() {
    try {
        const resposta = await fetch('banco_questoes.json');
        if (!resposta.ok) throw new Error();
        bancoDeDados = await resposta.json();
        renderizarMenu();
    } catch (erro) {
        listaProvas.innerHTML = "<p style='color:red;'>Erro ao carregar banco_questoes.json.</p>";
    }
}

// 2. Renderiza a tela inicial
function renderizarMenu() {
    listaProvas.innerHTML = '';
    
    if(bancoDeDados.length === 0) {
        listaProvas.innerHTML = "<p>Nenhuma questão encontrada nas pastas.</p>";
        return;
    }

    bancoDeDados.forEach((materia, index) => {
        const div = document.createElement('div');
        div.className = 'card-prova';
        
        // Pega nomes mais limpos (ex: N1 e HAM)
        const caminhoSplit = materia.categoria.split(' > ');
        const nomeMateria = caminhoSplit.pop(); 
        const modulo = caminhoSplit.join(' > ') || 'Diversos'; 

        div.innerHTML = `
            <div class="info-prova">
                <span>${modulo}</span>
                <h3 style="margin-top: 8px;">${nomeMateria}</h3>
                <small>${materia.questoes.length} questões acumuladas</small>
            </div>
            <button class="btn-iniciar" onclick="iniciarProva(${index})">Resolver Questões</button>
        `;
        listaProvas.appendChild(div);
    });
}

// 3. Inicia uma prova específica
function iniciarProva(indexProva) {
    const prova = bancoDeDados[indexProva];
    questoesAtuais = prova.questoes;
    tituloProva.innerText = prova.categoria; 
    
    // Troca de tela
    menuContainer.classList.add('hidden');
    quizContainer.classList.remove('hidden');
    
    initSelect();
    carregarQuestao(0);
}

// 4. Retorna ao menu inicial
function voltarAoMenu() {
    quizContainer.classList.add('hidden');
    menuContainer.classList.remove('hidden');
}

// -- FUNÇÕES DO QUIZ --
function limparTracosPdf(texto) {
    return texto.replace(/000155\.41001b\.[a-z0-9.]+\s*Pgina\s+\d+\s+de\s+\d+/g, '').trim();
}

function initSelect() {
    elJumpTo.innerHTML = '';
    questoesAtuais.forEach((_, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = `Questão ${index + 1}`;
        elJumpTo.appendChild(option);
    });
}

function carregarQuestao(indice) {
    indiceAtual = indice;
    elJumpTo.value = indiceAtual;
    const questao = questoesAtuais[indiceAtual];

    elQNumber.innerText = `Questão ${indiceAtual + 1} de ${questoesAtuais.length}`;
    elQuestionText.innerHTML = limparTracosPdf(questao.enunciado);
    
    elOptionsList.innerHTML = '';
    questao.opcoes.forEach((opcao, index) => {
        const li = document.createElement('li');
        const letra = String.fromCharCode(65 + index);
        li.innerHTML = `
            <label class="option-label" for="opcao-${index}" id="label-${index}">
                <input type="radio" name="quiz-opcao" id="opcao-${index}" value="${index}" onclick="selecionarOpcao(${index})">
                <span><strong>${letra})</strong> ${limparTracosPdf(opcao)}</span>
            </label>
        `;
        elOptionsList.appendChild(li);
    });

    elFeedbackContainer.style.display = 'none';
    elSubmitBtn.style.display = 'block';
    elSubmitBtn.disabled = false;
    elBtnPrev.disabled = (indiceAtual === 0);
    elBtnNext.disabled = (indiceAtual === questoesAtuais.length - 1);
}

function selecionarOpcao(index) {
    document.querySelectorAll('.option-label').forEach(label => label.classList.remove('selected'));
    document.getElementById(`label-${index}`).classList.add('selected');
}

function verificarResposta() {
    const inputs = document.getElementsByName('quiz-opcao');
    let selecionada = -1;
    for (let i = 0; i < inputs.length; i++) if (inputs[i].checked) selecionada = parseInt(inputs[i].value);
    
    if (selecionada === -1) return alert("Selecione uma alternativa.");

    const questao = questoesAtuais[indiceAtual];
    inputs.forEach(inp => inp.disabled = true);
    elSubmitBtn.style.display = 'none';
    
    elFeedbackContainer.style.display = 'block';
    elExplanationText.innerHTML = `<strong>Explicação:</strong><br>${limparTracosPdf(questao.explicacao)}`;

    if (selecionada === questao.respostaCorretaIndex) {
        elFeedbackContainer.className = 'feedback-container correct';
        elFeedbackTitle.innerText = "Resposta Correta! ✅";
    } else {
        elFeedbackContainer.className = 'feedback-container wrong';
        elFeedbackTitle.innerText = `Resposta Incorreta ❌ (A correta era ${String.fromCharCode(65 + questao.respostaCorretaIndex)})`;
    }
}

function proximaQuestao() { if (indiceAtual < questoesAtuais.length - 1) carregarQuestao(indiceAtual + 1); }
function questaoAnterior() { if (indiceAtual > 0) carregarQuestao(indiceAtual - 1); }
function irParaQuestao(idx) { carregarQuestao(parseInt(idx)); }

window.onload = carregarBanco;