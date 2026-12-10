# Design reference: yashvardhan.me redesign

Source: https://claude.ai/code/artifact/dae2307b-533d-4007-a72a-b121e7aaf0ac

These are reference artboards from the design canvas, not production code.
They use the canvas runtime (<x-dc>, <sc-for>, <sc-if>, {{holes}}, renderVals()).
Read them for markup structure, tokens, copy and spacing; build real components per docs/HANDOVER.md.

| File | Page |
| --- | --- |
| Main.dc.html / MainLight.dc.html | Home |
| Project.dc.html / ProjectLight.dc.html | Work case study |
| Post.dc.html / PostLight.dc.html | Writing post |
| Journal.dc.html / JournalLight.dc.html | Journal |
| JournalEntry.dc.html / JournalEntryLight.dc.html | Single journal entry |
| About.dc.html / AboutLight.dc.html | About |
| System.dc.html | Tokens and components |
| canvas.json | Canvas layout (ignore for the build) |

The artboards load `./support.js` (the canvas runtime). It isn't copied here: it isn't part
of the design. To click through the prototype,
open the canvas link above.
