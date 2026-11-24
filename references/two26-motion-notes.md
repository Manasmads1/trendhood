# Motion reference notes

Research sources consulted for the TrendHood motion pass:

- Two26 Studio live homepage: https://two26.studio/
- Supplied loading reference: https://lottiefiles.com/free-animation/loading-JP47z4wZEj
- Lottie asset surfaced by the reference page: https://assets-v2.lottiefiles.com/a/d62d68ce-1150-11ee-836b-2fdc9f56f40f/nlrTeVZKPl.lottie

Observed Two26 language:

- Opening state: pale blush background, orange center identity, curved orange/blush stroke ribbons, then a large editorial homepage reveal.
- Palette: blush pink field, fluorescent orange action color, charcoal/black utility labels, and white paper surfaces.
- Interaction: slow transform-based image movement, visible but restrained hover/tap response, orange accent changes, marquee rhythm, thin rules, oversized display typography, and generous whitespace.
- Motion implementation cues: GSAP, SplitText, ScrollTrigger, Lenis, and Lottie are referenced by the live site. TrendHood uses its existing Framer Motion stack plus CSS transforms, IntersectionObserver, and requestAnimationFrame so the storefront stays lightweight and responsive.
- Loading adaptation: TrendHood uses the supplied watercolor logo, orange/blush ribbons, and a compact dot cadence inspired by the linked loading animation. Reduced-motion preferences disable transforms and the loader.
