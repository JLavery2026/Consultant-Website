document.querySelectorAll(".work-video").forEach((video) => {
  const stage = video.querySelector(".work-video-stage");
  const play = video.querySelector(".work-play");
  const external = video.querySelector(".work-external");
  const options = video.querySelectorAll(".work-video-options button");

  function playFilm() {
    const frame = document.createElement("iframe");
    frame.title = play.getAttribute("aria-label").replace(/^Play /, "");
    frame.src = play.dataset.embed;
    frame.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    stage.querySelector("iframe")?.remove();
    stage.append(frame);
    frame.focus();
  }

  play.addEventListener("click", playFilm);
  options.forEach((option) => {
    option.addEventListener("click", () => {
      options.forEach((item) => item.setAttribute("aria-pressed", item === option));
      stage.dataset.portrait = option.dataset.portrait;
      play.dataset.embed = option.dataset.embed;
      play.setAttribute("aria-label", "Play " + option.textContent);
      external.href = option.dataset.external;
      playFilm();
    });
  });
});

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const cards = document.querySelectorAll(".work-grid .work-card");
  const revealCards = new IntersectionObserver((entries, observer) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({ target }, index) => {
      observer.unobserve(target);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || target.matches(":focus-visible")) return;
      target.animate(
        [{ opacity: 0, translate: "0 24px" }, { opacity: 1, translate: "0 0" }],
        { duration: 470, delay: index * 65, easing: "cubic-bezier(.2,.75,.25,1)", fill: "backwards" }
      );
    });
  }, { threshold: 0.1 });
  cards.forEach((card) => revealCards.observe(card));
}

const farmersClips = document.querySelectorAll(".farmers-main-video, .farmers-gallery-film video");
farmersClips.forEach((clip) => {
  const poster = clip.parentElement.querySelector(".work-play");
  poster?.addEventListener("click", () => {
    poster.hidden = true;
    clip.hidden = false;
    clip.focus({ preventScroll: true });
    clip.play().catch(() => {});
  });
  clip.addEventListener("play", () => {
    farmersClips.forEach((other) => {
      if (other !== clip) other.pause();
    });
  });
});

window.addEventListener("hashchange", () => {
  farmersClips.forEach((clip) => {
    if (!clip.closest(".view").classList.contains("active")) clip.pause();
  });
});
