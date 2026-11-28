# Build notes — Melody in Frame v4

Fourth presentation, second with the dependency-free Node renderer
(v1/v2 died in the sandbox for want of Pillow; v3 proved the fix and
finished its dev grade). This one is the dark staff card: a grand
staff as the hero image, night-blue gradient, gold frame.

Implementation differs from v3 on purpose: a Canvas class, glyph
paths stored as compact path strings parsed at run time, filled
polygon flags, scanline polygon fill. Only the melody data and the
PNG-over-zlib approach carry over.

Melody: A5 E4 A5 C4 D4 G5 A4 D5, beats 0.5 1 0.5 1 0.5 0.5 0.5 1.
Melody No. = Prelude Pass #550 (register() tx
0x3c839fec13c3fc7ba8e3a49b0920faf642da4faca21b45764c839ecdf38050ad).
Deterministic: two runs byte-identical, 1024x768, ~16 KB.
