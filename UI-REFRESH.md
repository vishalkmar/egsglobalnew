# Public website UI refresh

Keep the existing written content, navy theme (#294d6b), service routes, forms and submission behavior. Improve the presentation in this order. The recently refined portal forms retain their compact design.

1. Landing page, shared brand assets, navigation, footer and public typography.
2. About page.
3. Contact page and public enquiry form.
4. MEA attestation.
5. PCC legalization and apostille.
6. Translation.
7. HRD attestation.
8. Sticker visa.
9. E-visa.
10. Insurance and dummy ticket.
11. Embassy appointment and submission assistance.
12. Meet and greet.
13. Accommodation.
14. Courier support and tracking.
15. Responsive, accessibility, links, image and production-build verification.

## Design direction

Navy and white, restrained pale-blue surfaces, consistent line icons, natural stock photography, clear typography, generous but controlled spacing, rectangular image compositions, and accessible navigation. No decorative typing effects or oversized floating shapes. Each page retains its existing information.

## Asset sources

Brand mark: https://evrenglobalsolutions.com/ImagesEGS/logo180x60.png (matches the supplied EGS mark; rendered without changing the original artwork).

Stock photographs are downloaded locally from Pexels. Source details are recorded in `public/media/sources.json`.

## Progress

Completed: phases 1-15.

- Unified public header, footer, typography, spacing, service heroes and responsive cards. Existing service descriptions, destination information, rates, stats and navy theme retained.
- Original EGS mark used in public header/footer, user/admin layouts and login pages; SVG favicon installed. Existing PWA icons already use the EGS mark.
- Local stock photography replaces low-resolution and generated promotional images. Additional source records: `public/media/additional-sources.json`.
- Service actions connected to existing application/enquiry routes. Hotel gallery uses an accessible dialog; translation comparison uses a keyboard/touch range control.
- Browser verification: all 17 public routes at 320, 390 and 1440 pixels (51 checks): no horizontal overflow, broken images, missing process anchors or runtime errors.
- Interaction checks passed for mobile/desktop menus, insurance switching, service links, translation comparison, accommodation carousel and detail dialog. Courier tracking and contact form tested with mocked responses; no live enquiries sent.
- Compact portal forms checked separately at 320, 360, 375, 390, 768 and 1366 pixels, including uploads and close/navigation behavior.
- Production build passed. Existing dependency/PostCSS warnings remain. Not deployed.

Existing footer newsletter/social placeholders were outside the presentation changes; newsletter delivery and external social profiles are not configured by this refresh.
