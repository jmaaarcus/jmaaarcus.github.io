#!/bin/bash
# Rebuild the four essay PDFs and the previews used on the product pages.
# Requires TeX Live, Poppler, zip and unzip. The site build uses the checked-in output.
set -euo pipefail
cd "$(dirname "$0")/.."
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
cp examples/*.tex "$work"
unzip -p public/tours/yeet/disk-spectrum.zip modes.tex > "$work/modes.tex"
for app in yeet elan koala lilypad; do
  out="public/tours/$app"
  if [[ $app == lilypad ]]; then out=sites/lilypad/public; fi
  (cd "$work" && latexmk -silent -xelatex -halt-on-error -interaction=nonstopmode "$app.tex")
  cp "$work/$app.pdf" "$out/essay.pdf"
  pdftoppm -scale-to 520 -png -singlefile -f 3 "$work/$app.pdf" "$out/chapter"
done
(cd "$work" && zip -q -X source.zip yeet.tex essay.tex modes.tex)
cp "$work/source.zip" public/tours/yeet/essay-source.zip
