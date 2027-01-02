# Technical audit of the page, 2027-01-02

Build `4d7ceec`, headless Chromium, 1280 by 720 dark and light, 390 by 844 dark, on the entry Jump-up. Score: 14 of 20.

| Area | Score of 4 | Main finding |
|---|---|---|
| Accessibility | 3 | No `h1`. The Tab key does not reach a list row, only its buttons. The arrow keys do move through the list |
| Performance | 2 | 53,609 DOM nodes, because all 1,681 rows are drawn. 5.46 MB of HTML goes out with no compression; gzip makes it 1.61 MB |
| Responsive | 3 | Nothing overflows at 390 px. Source numbers are 8 by 14 px and the blend's arrows 22 by 26 px, too small to touch |
| Theming | 3 | The dark ink `#1b1e2b` is written out 9 times in the template |
| Integrity | 3 | The design detector finds nothing. The map still has the older "Family Any" filters |

- **P2, list size:** draw only the rows in view. This is the largest gain.
- **P2, compression:** send the page with gzip from `serve.ts`. It matters on a phone over Wi-Fi.
- **P2, touch targets:** give source numbers and blend arrows at least 24 by 24 px.
- **P2, headings:** make the name of the open entry the `h1`.
- **P3, contrast:** one tag on the light page has 4.47 to 1, and the limit is 4.5 to 1.

Good: every button and field has a name, all other text in view passes contrast, and motion stops when the system asks for less.

Not checked: a screen reader, Firefox, Safari, a real phone, and the contrast of text inside drawings.
