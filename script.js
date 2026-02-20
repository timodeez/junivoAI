const clientValueSlider = document.getElementById("clientValue");
const missedCallsSlider = document.getElementById("missedCalls");
const clientValueLabel = document.getElementById("clientValueLabel");
const missedCallsLabel = document.getElementById("missedCallsLabel");
const revenueResult = document.getElementById("revenueResult");

let displayedRevenue = 0;
let animationId;

function formatMoney(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}

function getAnnualRevenueLeak() {
  const clientValue = Number(clientValueSlider.value);
  const missedCalls = Number(missedCallsSlider.value);
  return clientValue * missedCalls * 52;
}

function animateRevenue(target) {
  cancelAnimationFrame(animationId);
  const startValue = displayedRevenue;
  const delta = target - startValue;
  const startTime = performance.now();
  const duration = 380;

  const tick = (now) => {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    displayedRevenue = Math.round(startValue + delta * eased);
    revenueResult.textContent = formatMoney(displayedRevenue);

    if (progress < 1) {
      animationId = requestAnimationFrame(tick);
    }
  };

  animationId = requestAnimationFrame(tick);
}

function updateCalculator() {
  clientValueLabel.textContent = formatMoney(Number(clientValueSlider.value));
  missedCallsLabel.textContent = missedCallsSlider.value;
  animateRevenue(getAnnualRevenueLeak());
}

clientValueSlider.addEventListener("input", updateCalculator);
missedCallsSlider.addEventListener("input", updateCalculator);
updateCalculator();

const audioCards = document.querySelectorAll("[data-audio-card]");

function resetAudioCard(card) {
  const button = card.querySelector(".audio-toggle");
  button.textContent = "Play Demo";
  card.classList.remove("playing");
}

function stopOtherCards(activeCard) {
  audioCards.forEach((card) => {
    if (card !== activeCard) {
      const audio = card.querySelector("audio");
      audio.pause();
      audio.currentTime = 0;
      resetAudioCard(card);
    }
  });
}

audioCards.forEach((card) => {
  const button = card.querySelector(".audio-toggle");
  const audio = card.querySelector("audio");

  button.addEventListener("click", async () => {
    if (!audio.paused) {
      audio.pause();
      audio.currentTime = 0;
      resetAudioCard(card);
      return;
    }

    stopOtherCards(card);
    try {
      await audio.play();
      card.classList.add("playing");
      button.textContent = "Pause Demo";
    } catch (error) {
      // Keep UI stable when autoplay/network policies block playback.
      resetAudioCard(card);
    }
  });

  audio.addEventListener("ended", () => {
    resetAudioCard(card);
  });

  audio.addEventListener("pause", () => {
    if (audio.currentTime === 0 || audio.ended) {
      resetAudioCard(card);
    }
  });
});
