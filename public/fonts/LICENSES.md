# Font licenses & provenance — shipulin.md

All six families are licensed under the **SIL Open Font License, Version 1.1**
(OFL-1.1) and ship with full Cyrillic coverage. The `.woff2` files in this
directory are **modified versions** of the upstream fonts: subset to Latin-1 +
Cyrillic + typographic punctuation and, for the variable fonts, clamped in axis
range and re-encoded to woff2 by `scripts/build-fonts.sh`. Subsetting and axis
clamping are explicitly permitted by the OFL (Modified Version). No Reserved
Font Name is used by the derived files (the original family names are retained
under the license, which permits use of the primary name for unmodified naming;
we do not rename or re-release under a new family name).

The full OFL-1.1 text (identical for every family) is reproduced at the bottom
of this file.

## Files in this directory

| File | Role | Family | Axes kept | Source |
|---|---|---|---|---|
| `cormorant.woff2` | Display (roman) | Cormorant | `wght 300–600` | see below |
| `cormorant-italic.woff2` | Display (italic) | Cormorant | `wght 300–600` | see below |
| `cormorant-sc-medium.woff2` | Small caps (500) | Cormorant SC | static Medium (500) | see below |
| `cormorant-sc-semibold.woff2` | Small caps (600) | Cormorant SC | static SemiBold (600) | see below |
| `literata.woff2` | Body (roman) | Literata | `wght 400–700`, `opsz` pinned 18 | see below |
| `literata-italic.woff2` | Body (italic) | Literata | `wght 400–700`, `opsz` pinned 18 | see below |
| `golos-text.woff2` | Sans (UI) | Golos Text | `wght 400–700` | see below |
| `marck-script.woff2` | Script | Marck Script | static (single weight) | see below |
| `jetbrains-mono.woff2` | Mono (code) | JetBrains Mono | `wght 400–700` | see below |

## Provenance and copyright notices

### Cormorant — Display
- **Copyright 2015 the Cormorant Project Authors** (github.com/CatharsisFonts/Cormorant).
- License: OFL-1.1.
- Upstream (Google Fonts mirror, variable TTFs):
  - https://github.com/google/fonts/tree/main/ofl/cormorant
  - `Cormorant[wght].ttf`, `Cormorant-Italic[wght].ttf`
- Original project: https://github.com/CatharsisFonts/Cormorant
- OFL text: https://github.com/google/fonts/blob/main/ofl/cormorant/OFL.txt

### Cormorant SC — Small caps
- **Copyright 2015 the Cormorant Project Authors** (github.com/CatharsisFonts/Cormorant).
- License: OFL-1.1.
- Upstream (Google Fonts mirror, static TTFs):
  - https://github.com/google/fonts/tree/main/ofl/cormorantsc
  - `CormorantSC-Medium.ttf`, `CormorantSC-SemiBold.ttf`
- Original project: https://github.com/CatharsisFonts/Cormorant
- OFL text: https://github.com/google/fonts/blob/main/ofl/cormorantsc/OFL.txt

### Literata — Body
- **Copyright 2017 The Literata Project Authors** (https://github.com/googlefonts/literata).
- License: OFL-1.1.
- Upstream (Google Fonts, variable TTFs):
  - https://github.com/google/fonts/tree/main/ofl/literata
  - `Literata[opsz,wght].ttf`, `Literata-Italic[opsz,wght].ttf`
- OFL text: https://github.com/google/fonts/blob/main/ofl/literata/OFL.txt

### Golos Text — Sans
- **Copyright 2019 The Golos Text Project Authors** (https://github.com/googlefonts/golos-text).
- License: OFL-1.1.
- Upstream (Google Fonts, variable TTF):
  - https://github.com/google/fonts/tree/main/ofl/golostext
  - `GolosText[wght].ttf`
- OFL text: https://github.com/google/fonts/blob/main/ofl/golostext/OFL.txt

### Marck Script — Script
- **Copyright (c) 2011, Denis Masharov <denis.masharov@gmail.com> & Marck Fogel,
  with Reserved Font Name "Marck Script".**
- License: OFL-1.1.
- Upstream (Google Fonts, static TTF):
  - https://github.com/google/fonts/tree/main/ofl/marckscript
  - `MarckScript-Regular.ttf`
- OFL text: https://github.com/google/fonts/blob/main/ofl/marckscript/OFL.txt

### JetBrains Mono — Mono
- **Copyright 2020 The JetBrains Mono Project Authors** (https://github.com/JetBrains/JetBrainsMono).
- License: OFL-1.1.
- Upstream (Google Fonts, variable TTF):
  - https://github.com/google/fonts/tree/main/ofl/jetbrainsmono
  - `JetBrainsMono[wght].ttf`
- Original project: https://github.com/JetBrains/JetBrainsMono
- OFL text: https://github.com/google/fonts/blob/main/ofl/jetbrainsmono/OFL.txt

---

## SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007

```
PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
```
