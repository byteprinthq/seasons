# Seasons

Dress your panel for a time of the year. Lanterns in Ramadan, sweets and bunting for Eid, quiet snow in winter, a birthday with balloons: by a plan for the whole
year, or right now.

Made by [Zrzur](https://zrzur.com), part of [Byteprint](https://github.com/byteprinthq): extensions and a new look for Pterodactyl v2.

![The page of Seasons: the celebrations that come next, each with a switch, and a preview](art/page.webp)

## What you get

- **Thirty celebrations, each drawn for itself,** switched on by one press: Ramadan, both Eids, Islamic New Year, Mawlid; Advent, Saint Nicholas, Christmas, Epiphany,
  Carnival, Easter, Orthodox Christmas and Easter; Lunar New Year, Mid-Autumn, Diwali, Holi, Nowruz, Hanukkah, Day of the Dead, Thanksgiving, Oktoberfest,
  Saint Patrick; New Year, Valentine, Mother's and Father's Day, Halloween, the birthday of your panel, and the national days of more than a hundred countries, in their colours only.

- **The right days by themselves,** worked out on your panel for every year. The page begins with what comes next.
- **Nine kinds of movement,** each drawn for this extension in several shapes: snow, autumn leaves, blossom, rain on glass, fireflies, Ramadan lanterns that hang from
  the top, paper lanterns that float, confetti and fireworks. In three strengths.
- **Small touches that stand still:** warm or coloured lights, a garland or pennants along the top, snow lying on the boxes, and a greeting that you write in each language.
- **A plan for the year.** The celebrations and the four seasons are ready, in groups and with a search; nothing is on until you say so.
  Add your own. When two meet on a day, the upper one in your list shows. Northern or southern half of the earth.
- **Or right now,** until a day you choose. It ends by itself.
- **A preview at once,** made by the same code that dresses the panel.
- **Everybody decides for themselves.** One press on the leaf in the bar or in the menu, "Without decoration", and it is off for this person on all their devices. The leaf
  stays, dimmed, and brings it back. So does the switch in the account.

## Every feature in pictures

### Choose what is celebrated

Switch a celebration on and it comes back every year. A preview beside the list shows how it looks.

![Celebrations that are celebrated widely, with their days](art/celebrations.webp)

### Change one plan

Its days, how much is shown and the greeting.

![The settings of the plan for Ramadan](art/plan.webp)

### Christmas

Baubles hang over the list of servers, snow falls and the greeting stands at the top.

![The list of servers dressed for Christmas](art/christmas.webp)

### Ramadan

Lanterns on the settings of a server.

![The settings of a server with Ramadan lanterns](art/ramadan.webp)

### In Arabic and on a phone

<img src="art/arabic.webp" width="66%" alt="The page of Seasons in Arabic, from right to left"> <img src="art/phone.webp" width="26%" alt="The page of Seasons on a phone">

## It does not disturb

- Nothing that moves is drawn over words, fields, small pictures or buttons: it fades out before it gets there. Clicks go through it.
- To know where the words are, it reads the page in pieces of about 2 ms, when the browser has nothing else to do and only once nobody scrolls. While a box scrolls,
  nothing is drawn on it.
- Whoever asks their device for less motion sees no movement at all: lanterns, stars and the line along the top hang still.
- It stops when the tab is hidden, when the battery is at 20 percent or less and not charging, and when pages get slow. Before that it does with fewer pieces by itself.
- The console and the file editor stay plain until you say otherwise.
- When nothing is on, people load about 4 KB of code and a small stylesheet (compressed), and nothing is drawn. No page asks the panel a second time: what is on comes
  with the page. The drawings, about 18 KB compressed and 20 KB more for the celebrations, are only loaded when something is on.

## Install

You need Pterodactyl v2 with PHP 8.4.

**In the panel.** Download the `.pteroext` file of the [newest release](https://github.com/byteprinthq/seasons/releases/latest). In the admin area open **Extensions**, press **Install**,
choose the file and tick **Enable after install**. For an update do the same with the newer file; the panel asks before it replaces the old one.

**With one press.** Our free page [Byteprint](https://github.com/byteprinthq/byteprint#install) in the admin area lists all our extensions, installs and updates them, and goes back when
you do not like a version. You bring it into the panel once.

**With one line.** [byp](https://github.com/byteprinthq/byteprint) is our free tool for the machine the panel runs on. It installs, updates and takes back:

    byp install https://github.com/byteprinthq/seasons

Nothing changes until you switch a plan on.

Seven languages: English, Arabic, German, French, Spanish, Russian, Chinese. The panel takes the word in its menu from the package, so that one stays
English unless the extension [Languages](https://github.com/byteprinthq/languages) is installed.

## Settings

Admin, Seasons:

| Setting | Default | What it does |
|---|---|---|
| Right now | off | Starts today, ends after the day you choose, comes before every plan |
| Plans for the year | 34, all off | Days, movement, strength, line at the top, snow on the boxes, greeting. The order decides |
| Only in the evening | on for summer | Moves from 18:00 to 6:00 by the clock of whoever looks |
| Your half of the earth | northern | Puts the four seasons into the right months |
| On the sign-in page | on | Everybody who opens the address of your panel sees it |
| On the pages inside | on | For everybody who is signed in |
| Console and file editor | off | People work there |

Days begin at midnight in the time zone of your panel (`APP_TIMEZONE`). A plan for 29 February takes 28 February in other years.

### Ramadan and Eid

The panel works these days out by itself, by the rule of the Umm al-Qura calendar of Mecca: the new moon and the sunset there. Nothing is asked from outside. Ramadan
lasts until the day before Eid al-Fitr, Eid al-Fitr is three days (1 to 3 Shawwal), Eid al-Adha four (10 to 13 Dhu al-Hijja). In your country the
days may begin a day earlier or later, because that depends on the moon being seen. Move them by up to two days; this applies to that one time only.

The calculation gives the announced first day for Eid al-Fitr from 2019 to 2026 and for Eid al-Adha from 2019 to 2025. That does not promise the same for years to come.

### All other days

| By rule | |
|---|---|
| Easter, Carnival, Advent, Orthodox Easter | The calendars of the western and eastern churches |
| Lunar New Year, Mid-Autumn | The Chinese calendar with its extra months, by the clock of Beijing |
| Diwali, Holi | New and full moon by the clock of India. Regions differ, so it may be off by a day |
| Nowruz | The beginning of spring, by the clock of Tehran |
| Hanukkah | The arithmetic Jewish calendar, from the evening before |
| Mother's Day, Father's Day, Thanksgiving | The rule of the country you choose |

All of them can be moved by up to two days for one year. Lunar New Year, Nowruz and Hanukkah were compared with the calendars built into Node for 1950 to 2100.

National days show colours and nothing else. Countries without a national day, or with one that people there argue about, are not in the list: make a plan of your own for them.

## Rights

Only administrators open the page and change the plans. Everybody who is signed in can switch the decoration off for themselves, and for nobody else.

## With Plans

With the extension [Plans](https://github.com/byteprinthq/plans) you decide per group of eggs whether the pages of a server are dressed. Where Seasons is closed, no decoration is drawn on that server's pages and the leaf
is not there. The other pages, your plans, your page and everybody's own choice are not touched. What is closed comes with the panel's own answer about the server.
Without Plans nothing changes.

## Limits

- In a browser that does not allow drawing (no canvas), the page stays plain.
- Browsers do not tell whether a battery saver is on. This extension goes by the charge and by how fast pages are drawn.
- When you save, other people see it with the next page they load. Pages that stay open know what comes in the next 45 days.
- In a theme with boxes of its own making, the snow may not find all of them.

## What leaves your panel

Nothing. Visitors on the sign-in page get what is on now, its greeting, and nothing of your plans.

## Remove it

    byp remove seasons

Your plans and everybody's choice go with it. Only one word stays in the browsers of people who pressed "Without decoration": `seasons.off`.

## Build it yourself

    byp dev

`tests/` holds what is checked: the calendar (`units.php`), rights and wrong input (`rules.php`), and that page and panel count the same days (`year.mjs`).

## Made by Zrzur

This is part of [Byteprint](https://github.com/byteprinthq), a volunteer project by [Zrzur](https://zrzur.com), the open-source group chat for friends and communities.
Questions and wishes: the issues here, or the [Zrzur server](https://zrzur.cc/zrzur).

## Licence

[PolyForm Perimeter 1.0.0](LICENSE). Copyright (c) 2026 [Zrzur](https://zrzur.com). In plain words (the licence itself is what counts):

- You may use it for free, also on a panel you earn money with.
- You may read the code, change it for yourself, and send changes back.
- You may not sell it, sell a changed version, or offer something in its place, not even for free.
- The notice with our name stays in every copy.
- Parts that came from others keep their own licence. They are named in the file.

The source is open to read; it is not "open source" in the sense of the Open Source Initiative, because of the third point.
