"use strict";

const CHECKOUT_URL = "https://SEU-LINK-DE-CHECKOUT-AQUI";
const WHATSAPP_NUMBER = "5500000000000";
const STORAGE_KEY = "quiz_emagrecimento_funnel_v3";

const stepImages = [
  {
    src: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1080&q=80",
    alt: "Prato saudavel com verduras e proteina"
  },
  {
    src: "https://images.unsplash.com/photo-1484981138541-3d074aa97716?auto=format&fit=crop&w=1080&q=80",
    alt: "Pessoa planejando metas"
  },
  {
    src: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1080&q=80",
    alt: "Refeicao equilibrada"
  },
  {
    src: "https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=1080&q=80",
    alt: "Pessoa treinando"
  },
  {
    src: "https://images.unsplash.com/photo-1434596922112-19c563067271?auto=format&fit=crop&w=1080&q=80",
    alt: "Relogio marcando rotina"
  },
  {
    src: "https://images.unsplash.com/photo-1541534401786-2077eed87a74?auto=format&fit=crop&w=1080&q=80",
    alt: "Treino funcional"
  },
  {
    src: "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=1080&q=80",
    alt: "Pessoa confiante apos treino"
  }
];

const form = document.getElementById("quizForm");
const steps = Array.from(document.querySelectorAll(".step"));
const stepLabel = document.getElementById("stepLabel");
const progressText = document.getElementById("progressText");
const stepTitle = document.getElementById("stepTitle");
const progressBar = document.getElementById("progressBar");
const progressTrack = document.querySelector(".progress-track");
const backBtn = document.getElementById("backBtn");
const nextBtn = document.getElementById("nextBtn");
const finishBtn = document.getElementById("finishBtn");
const stageImage = document.getElementById("stageImage");
const quizHeader = document.getElementById("quizHeader");
const resultSection = document.getElementById("resultSection");
const restartBtn = document.getElementById("restartBtn");

const resultHeadline = document.getElementById("resultHeadline");
const resultSubline = document.getElementById("resultSubline");
const rootCauseText = document.getElementById("rootCauseText");
const strategyText = document.getElementById("strategyText");
const executionText = document.getElementById("executionText");
const priorityList = document.getElementById("priorityList");
const checkoutBtn = document.getElementById("checkoutBtn");
const whatsBtn = document.getElementById("whatsBtn");
const integrationNote = document.getElementById("integrationNote");

let currentStep = 0;

function updateStageImage(stepIndex) {
  const imgData = stepImages[Math.min(stepIndex, stepImages.length - 1)];
  if (!imgData) return;

  stageImage.classList.remove("fade-in");
  stageImage.src = imgData.src;
  stageImage.alt = imgData.alt;

  requestAnimationFrame(function () {
    stageImage.classList.add("fade-in");
  });
}

function updateNavigation() {
  const total = steps.length;
  const percent = Math.round(((currentStep + 1) / total) * 100);

  stepLabel.textContent = "Etapa " + (currentStep + 1) + " de " + total;
  progressText.textContent = percent + "% concluido";
  progressBar.style.width = percent + "%";
  progressTrack.setAttribute("aria-valuenow", String(percent));
  stepTitle.textContent = steps[currentStep].dataset.title || "Etapa do quiz";

  backBtn.disabled = currentStep === 0;
  nextBtn.classList.toggle("hidden", currentStep === total - 1);
  finishBtn.classList.toggle("hidden", currentStep !== total - 1);
}

function showStep(index) {
  currentStep = Math.max(0, Math.min(index, steps.length - 1));
  steps.forEach(function (step, i) {
    step.classList.toggle("active", i === currentStep);
  });

  updateNavigation();
  updateStageImage(currentStep);
  saveSnapshot();
}

function validateRequiredFields(step) {
  const requiredFields = Array.from(step.querySelectorAll("[required]"));
  const checkedGroups = {};

  for (let i = 0; i < requiredFields.length; i += 1) {
    const field = requiredFields[i];

    if (field.type === "radio") {
      if (checkedGroups[field.name] !== undefined) continue;
      const radios = Array.from(step.querySelectorAll("input[type='radio'][name='" + field.name + "']"));
      const isChecked = radios.some(function (radio) {
        return radio.checked;
      });
      checkedGroups[field.name] = isChecked;

      if (!isChecked) {
        step.scrollIntoView({ behavior: "smooth", block: "center" });
        window.alert("Selecione uma opcao para continuar.");
        return false;
      }
      continue;
    }

    if (!field.checkValidity()) {
      field.focus();
      field.reportValidity();
      return false;
    }
  }

  return true;
}

function validateCheckboxGroups(step) {
  const groups = Array.from(step.querySelectorAll("[data-min-check]"));

  for (let i = 0; i < groups.length; i += 1) {
    const group = groups[i];
    const minCheck = Number(group.dataset.minCheck || "1");
    const checkedCount = group.querySelectorAll("input[type='checkbox']:checked").length;
    const errorTarget = group.dataset.errorTarget ? document.getElementById(group.dataset.errorTarget) : null;

    if (checkedCount < minCheck) {
      if (errorTarget) errorTarget.classList.remove("hidden");
      group.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }

    if (errorTarget) errorTarget.classList.add("hidden");
  }

  return true;
}

function validateStep(index) {
  const step = steps[index];
  if (!validateRequiredFields(step)) return false;
  if (!validateCheckboxGroups(step)) return false;
  return true;
}

function collectData() {
  const formData = new FormData(form);

  return {
    goal: formData.get("goal"),
    pain_points: formData.getAll("pain_points"),
    eating_pattern: formData.get("eating_pattern"),
    activity_level: formData.get("activity_level"),
    time_per_day: Number(formData.get("time_per_day") || 0),
    format_pref: formData.get("format_pref"),
    budget: formData.get("budget")
  };
}

function getReadinessScore(data) {
  let score = 0;

  if (data.goal === "15kg_plus" || data.goal === "10kg") score += 2;
  if (data.pain_points.length >= 3) score += 2;
  if (data.activity_level === "sedentario") score += 2;
  if (data.activity_level === "leve") score += 1;
  if (data.eating_pattern === "emocional" || data.eating_pattern === "instavel") score += 2;
  if (data.time_per_day <= 15) score += 1;
  if (data.format_pref === "mentoria" || data.format_pref === "completo") score += 1;
  if (data.budget === "alto") score += 2;
  if (data.budget === "medio") score += 1;

  return score;
}

function detectRootCause(data) {
  if (data.pain_points.includes("ansiedade") || data.pain_points.includes("compulsao") || data.eating_pattern === "emocional") {
    return {
      title: "Comportamento alimentar emocional",
      detail: "Seu maior gargalo hoje esta ligado ao impulso alimentar em momentos de estresse e cansaco.",
      strategy: "Foco em rotina anti-compulsao, saciedade inteligente e previsao dos gatilhos do dia.",
      priorities: [
        "Criar rotina de final de dia com refeicao proteica",
        "Definir 2 lanches de emergencia para evitar recaidas",
        "Aplicar protocolo de pausa de 5 minutos antes de beliscar"
      ]
    };
  }

  if (data.pain_points.includes("falta_tempo") || data.eating_pattern === "fora") {
    return {
      title: "Falta de estrutura na rotina",
      detail: "Sua rotina esta puxada e sem planejamento, o que aumenta escolhas por conveniencia.",
      strategy: "Plano enxuto com refeicoes repetiveis e blocos de preparo estrategicos.",
      priorities: [
        "Definir 3 refeicoes base para repetir na semana",
        "Organizar compras e preparo em 2 blocos de 30 minutos",
        "Montar versao rapida para dias de agenda cheia"
      ]
    };
  }

  if (data.pain_points.includes("sedentarismo") || data.activity_level === "sedentario") {
    return {
      title: "Baixo gasto energetico semanal",
      detail: "O nivel atual de movimento dificulta acelerar o emagrecimento com consistencia.",
      strategy: "Aumentar atividade gradualmente com treinos curtos e metas de passos.",
      priorities: [
        "Subir para 3 treinos curtos por semana",
        "Meta diaria de passos com progressao semanal",
        "Fixar horario de treino para reduzir falhas"
      ]
    };
  }

  if (data.pain_points.includes("fim_semana")) {
    return {
      title: "Quebra de consistencia no fim de semana",
      detail: "A semana anda, mas o excesso no fim de semana reduz o progresso geral.",
      strategy: "Criar limites claros para refeicoes livres e manter estrutura minima no sabado e domingo.",
      priorities: [
        "Planejar 1 refeicao livre com limite definido",
        "Manter cafe da manha proteico no fim de semana",
        "Incluir treino curto no sabado ou domingo"
      ]
    };
  }

  return {
    title: "Ajuste de execucao",
    detail: "Seu perfil indica potencial de resultado rapido com pequenas correcoes de consistencia.",
    strategy: "Aplicar um plano simples com metas de alimentacao e treino bem definidas.",
    priorities: [
      "Definir horario fixo para principais refeicoes",
      "Treinar 3 a 4 vezes por semana",
      "Revisar progresso semanal com ajustes"
    ]
  };
}

function getExecutionText(data) {
  const pace = data.time_per_day <= 15
    ? "blocos curtos diarios"
    : data.time_per_day <= 30
      ? "blocos de 30 minutos"
      : "blocos completos de treino e alimentacao";

  const support = data.format_pref === "pratico"
    ? "execucao independente"
    : data.format_pref === "guiado"
      ? "roteiro semanal guiado"
      : "suporte com ajustes frequentes";

  return "Melhor formato para voce: " + pace + " com " + support + ".";
}

function getChanceLabel(score) {
  if (score >= 8) return "alta";
  if (score >= 5) return "media";
  return "inicial";
}

function renderPriorityList(items) {
  priorityList.innerHTML = "";
  items.forEach(function (item) {
    const li = document.createElement("li");
    li.textContent = item;
    priorityList.appendChild(li);
  });
}

function setupOfferLinks() {
  checkoutBtn.onclick = null;
  checkoutBtn.href = CHECKOUT_URL;

  if (CHECKOUT_URL.includes("SEU-LINK-DE-CHECKOUT-AQUI")) {
    checkoutBtn.href = "#";
    checkoutBtn.onclick = function (event) {
      event.preventDefault();
      window.alert("Configure o CHECKOUT_URL no arquivo app.js para ativar o pagamento.");
    };

    integrationNote.textContent =
      "Para venda real: ajuste CHECKOUT_URL e WHATSAPP_NUMBER no app.js com seus dados.";
  } else {
    integrationNote.textContent = "Checkout online ativo.";
  }

  whatsBtn.href = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(
    "Oi, finalizei o quiz e quero liberar o protocolo premium para meu perfil."
  );
}

function showResult(data) {
  const score = getReadinessScore(data);
  const chance = getChanceLabel(score);
  const root = detectRootCause(data);

  resultHeadline.textContent = "Seu principal perfil hoje e: " + root.title + ".";
  resultSubline.textContent =
    "Probabilidade de resultado em 30 dias: " + chance + ". Quanto maior sua consistencia, maior o ritmo de evolucao.";
  rootCauseText.textContent = root.detail;
  strategyText.textContent = root.strategy;
  executionText.textContent = getExecutionText(data);
  renderPriorityList(root.priorities);
  setupOfferLinks();

  form.classList.add("hidden");
  quizHeader.classList.add("hidden");
  resultSection.classList.remove("hidden");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function saveSnapshot() {
  const snapshot = {};
  const fields = Array.from(form.querySelectorAll("input, select, textarea"));

  fields.forEach(function (field) {
    if (!field.name) return;

    if (field.type === "checkbox") {
      if (!snapshot[field.name]) snapshot[field.name] = [];
      if (field.checked) snapshot[field.name].push(field.value || "true");
      return;
    }

    if (field.type === "radio") {
      if (field.checked) snapshot[field.name] = field.value;
      else if (snapshot[field.name] === undefined) snapshot[field.name] = "";
      return;
    }

    snapshot[field.name] = field.value;
  });

  snapshot.__step = currentStep;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
}

function loadSnapshot() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;

  let snapshot;
  try {
    snapshot = JSON.parse(raw);
  } catch (error) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }

  const fields = Array.from(form.querySelectorAll("input, select, textarea"));
  fields.forEach(function (field) {
    if (!field.name || snapshot[field.name] === undefined) return;

    const savedValue = snapshot[field.name];

    if (field.type === "checkbox") {
      const list = Array.isArray(savedValue) ? savedValue : [];
      field.checked = list.includes(field.value || "true");
      return;
    }

    if (field.type === "radio") {
      field.checked = savedValue === field.value;
      return;
    }

    field.value = savedValue;
  });

  const restoredStep = Number(snapshot.__step);
  if (Number.isFinite(restoredStep)) {
    currentStep = Math.max(0, Math.min(restoredStep, steps.length - 1));
  }
}

function resetQuiz() {
  form.reset();
  localStorage.removeItem(STORAGE_KEY);
  const painError = document.getElementById("painError");
  if (painError) painError.classList.add("hidden");

  resultSection.classList.add("hidden");
  form.classList.remove("hidden");
  quizHeader.classList.remove("hidden");
  showStep(0);
}

nextBtn.addEventListener("click", function () {
  if (!validateStep(currentStep)) return;
  showStep(currentStep + 1);
});

backBtn.addEventListener("click", function () {
  showStep(currentStep - 1);
});

form.addEventListener("submit", function (event) {
  event.preventDefault();
  if (!validateStep(currentStep)) return;

  const data = collectData();
  showResult(data);
});

form.addEventListener("change", saveSnapshot);
restartBtn.addEventListener("click", resetQuiz);

loadSnapshot();
showStep(currentStep);
