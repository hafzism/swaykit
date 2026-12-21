# SwayKit: design references and decisions

The brief: an expressive component library with an interactive playground, AI-friendly source delivery, expressive interactions, and a strictly monochrome identity.

## References studied

- [React Bits](https://reactbits.dev/): inspected the live homepage, its editable hero, component gallery, source ownership messaging, code installation flow, and AI-ready documentation. SwayKit uses actual examples and real source delivery as the primary product demonstration.
- [Uiverse](https://uiverse.io/): reviewed its visual discovery, category/search flow, and get-code actions. SwayKit separates 3D Elements from UI Components. Both galleries offer search and links to the editor.
- [v0 screenshots guidance](https://v0.app/docs/screenshots) and [design mode](https://v0.app/docs/design-mode): reference-based layout analysis, explicit behaviour requirements, and live-preview refinement. This implementation was inspected and iterated in the browser rather than treating the first generated layout as final.
- [v0 text prompting](https://v0.app/docs/text-prompting): staged implementation, concrete technical constraints, and handling of empty/error states.
- [GSAP React guide](https://gsap.com/resources/React/) and [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/): scoped cleanup, responsive motion preferences, scrubbing, and component lifecycle management.
- [shadcn registry](https://ui.shadcn.com/docs/registry): source distribution using an established CLI.
- [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports): prebuilt routes and static assets for a low-cost hosting footprint.

## Interaction design

[21st’s component gallery](https://21st.dev/community/components) puts previews, search and source actions together. [23rd’s mechanical keyboard](https://www.23rd.dev/docs/components/mech-keyboard) demonstrates how each physical control can have its own response. SwayKit opens on a single instrument with an oversized wordmark. Its controls update the same configuration as the playground, including individual drum steps and channel mute states.

Pulse, Loop and Mix share a chassis, lighting and transport controls. Each instrument has distinct input geometry and synthesised audio. The gallery shows local renders and opens a single live model on demand. Audio stops when the instrument is hidden.

## Form

[MIT Tangible Media Group's inFORM](https://tangible.media.mit.edu/project/inform/) informed the idea of a shape display with physical affordances. [Teenage Engineering's OP–1 field](https://teenage.engineering/products/op-1) informed the restraint of the instrument layout, milled case, printed legends, and legible physical controls. No artwork, models, or source from either reference was copied. The entire object is procedural Three.js geometry with local canvas labels and a live display.

The visual composition uses a pale studio, oversized faint FORM lettering, a central oblique product view, and one short interaction hint. 768 caps and pistons use [InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html); control travel uses damped response, and the pin lattice uses substepped coupled springs. Interaction is spatial: brush, press/hold, drag, release, turn the dial with a wheel, move the fader, latch hold, change pattern, and inject an impulse. A portrait camera fit and projected touch region let users handle the object without trapping all page scrolling. Native controls and keyboard shortcuts provide alternatives.
