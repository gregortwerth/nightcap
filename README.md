# Nightcap

[Browse the cocktail book](https://gregortwerth.github.io/nightcap/) · [Try the Last Word](https://gregortwerth.github.io/nightcap/#drink/last-word)

A small, mobile-friendly menu for choosing drinks. Search by name or ingredient, filter by spirit, preparation, or ingredient count, and switch between a grid and a compact list. **Surprise me** picks from the current results. Use the heart to save drinks in this browser. Saved drinks stay on the device.

## Run locally

Download or clone this repository and serve the root with any static web server. With Python installed, run `python3 -m http.server 8000` and open [localhost](http://localhost:8000/). There is no install, build step, account system, database, analytics script, or external API. GitHub Pages serves the root of the main branch.

## Edit the menu

- `drinks.js` contains the collection. Copy an entry, give it a unique lowercase hyphenated ID, and edit the name, category, ingredients, and preparation. Keep existing IDs stable for links and saved drinks.
- `app.js` handles search, filters, the featured order, bookmarks, and dialogs. Edit the featured list to change which drinks appear first. The preparation filter matches the words in the first instruction.
- `index.html` and `style.css` define the page and responsive layout. The glass icons are decorative. The written recipe takes precedence for glassware and garnishes.
- Run `node --test menu.test.cjs` to check the collection. No packages are needed.

## Recipe notes

The first edition contains 224 drinks across 13 categories. House recipes and named variations keep their original measures. A few entries are incomplete or have only garnish notes. Seven have no preparation instructions. Tom Collins is pending because the source listed only its name. The personal stock list, shopping list, tried marks, and availability annotations are excluded. The menu makes no promises about ingredient availability, allergens, or alcohol content.

Future additions could include verified recipe notes and individually credited, reuse-permitted photos. Keep original photos or license details with each addition.

## References

- [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) for free static hosting.
- [Difford’s Cocktail Finder](https://www.diffordsguide.com/cocktails/search) for ingredient-based browsing ideas.
- [MDN on native modal dialogs](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal) for keyboard and focus behavior.
