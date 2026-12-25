# August’s Bar

[Browse the cocktail book](https://gregortwerth.github.io/nightcap/) · [Try the Last Word](https://gregortwerth.github.io/nightcap/#drink/last-word)

August’s personal cocktail notebook. Search by name or ingredient, filter by spirit, preparation, or ingredient count, and switch between a grid and a compact list. **Surprise me** picks from the current results. Use the heart to save drinks in this browser. Saved drinks stay on the device.

## August’s key

[On hand](https://gregortwerth.github.io/nightcap/?bar=stocked) · [On hand and untried](https://gregortwerth.github.io/nightcap/?taste=new&bar=stocked) · [August originals](https://gregortwerth.github.io/nightcap/?originals=yes)

Use the two sets of buttons together. Each count reflects the other group and the current menu filters. Tap the active option again to turn it off. The URL shares the tasting and bar settings, exact check count, and originals selection. Search text, spirit and preparation filters, and visitors’ hearts stay local.

Update a drink in `drinks.js` to keep the notebook current.

- Set `checks` to the number of checkmarks in August’s note. Zero displays an asterisk for an untried drink. Repeated checks carry no assumed rating.
- A bare ingredient is on hand. Keep a literal `+` next to any missing or unconfirmed item. Remove it when the item is on hand. The menu also checks the preparation lines for marked garnishes, alternatives, and other extras.
- A recipe without any plus signs appears under **On hand**. If only preparation has plus signs, the card points to the relevant notes.
- Append `(August Original)` to an original’s name to include it in the originals filter. Keep the ID stable.

## Run locally

Download or clone this repository and serve the root with any static web server. With Python installed, run `python3 -m http.server 8000` and open [localhost](http://localhost:8000/). There is no install, build step, account system, database, analytics script, or external API. GitHub Pages serves the root of the main branch.

## Edit the menu

- `drinks.js` contains the collection. Copy an entry, give it a unique lowercase hyphenated ID, and edit the name, category, ingredients, and preparation. Keep existing IDs stable for links and saved drinks.
- `app.js` handles search, filters, the featured order, bookmarks, and dialogs. Edit the featured list to change which drinks appear first. The preparation filter matches the words in the first instruction.
- `index.html` and `style.css` define the page and responsive layout. The glass icons are decorative. The written recipe takes precedence for glassware and garnishes.
- Run `node --test menu.test.cjs` to check the collection. No packages are needed.

## Recipe notes

The first edition contains 224 drinks across 13 categories. House recipes and named variations keep their original measures. A few entries are incomplete or have only garnish notes. Seven have no preparation instructions. Tom Collins is pending because the source listed only its name. The separate bottle inventory and shopping list stay private. Availability reflects August’s latest notes. The glass icons do not specify preparation or ingredients.

Future additions could include verified recipe notes and individually credited, reuse-permitted photos. Keep original photos or license details with each addition.

## References

- [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) for free static hosting.
- [Difford’s Cocktail Finder](https://www.diffordsguide.com/cocktails/search) for ingredient-based browsing ideas.
- [MDN on native modal dialogs](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal) for keyboard and focus behavior.
