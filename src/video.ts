/* Vídeo do topo: toca quando aparece e para fora da tela. Quem pausou não vê o vídeo voltar sozinho. */
const video = document.querySelector<HTMLVideoElement>("[data-topo-video]");

if (video && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let visivel = false;
  let pausadoPelaPessoa = false;
  video.addEventListener("pause", () => {
    if (visivel) pausadoPelaPessoa = true;
  });
  video.addEventListener("play", () => {
    pausadoPelaPessoa = false;
  });
  const observar = () =>
    new IntersectionObserver(
      ([entry]) => {
        visivel = Boolean(entry?.isIntersecting);
        if (!visivel) video.pause();
        else if (!pausadoPelaPessoa) video.play().catch(() => {});
      },
      { threshold: 0.4 },
    ).observe(video);
  // Só depois da página carregada, para o vídeo não disputar com o texto do topo.
  if (document.readyState === "complete") observar();
  else addEventListener("load", observar, { once: true });
}
