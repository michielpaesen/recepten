#!/usr/bin/env bash
# Kijkt of GitHub Pages geen lege bestanden serveert (gebeurd op 13-12-2026) en laat de site dan herbouwen.
# FORCEER=true: ook herbouwen als niets leeg is (om het herbouwen zelf te testen).
# Faalt (= mail van GitHub) als de site na het herbouwen nog altijd lege bestanden geeft.
set -u

BASIS="https://michielpaesen.github.io/recepten/"
BESTANDEN=("" boodschappen/ weekmenu/ toevoegen/ in-huis/ klantenkaarten/ eigen/ zoek.json
  assets/style.css assets/db.js assets/lijst.js assets/week.js assets/lijstje.js)
PAUZE="${PAUZE:-15}"

# Zet in LEEG de bestanden die met status 200 maar 0 bytes binnenkomen. GitHub bewaart per soort
# compressie een aparte kopie, dus ook vragen zoals een browser dat doet.
controleer() {
  LEEG=()
  local f enc
  for f in "${BESTANDEN[@]}"; do
    for enc in identity gzip "gzip, deflate, br, zstd"; do
      if [ "$(curl -s --max-time 60 -H "Accept-Encoding: $enc" -o /dev/null \
            -w '%{http_code} %{size_download}' "$BASIS$f?controle=$RANDOM$RANDOM")" = "200 0" ]; then
        LEEG+=("/$f ($enc)")
      fi
    done
  done
}

laatste_build() { gh api "repos/$GITHUB_REPOSITORY/pages/builds/latest" --jq "$1"; }

# Eerst wachten tot de net gepushte versie (GITHUB_SHA) gepubliceerd is.
if [ -n "${GITHUB_SHA:-}" ]; then
  for _ in $(seq 1 40); do
    case "$(laatste_build '.commit + " " + .status')" in
      "$GITHUB_SHA built"|"$GITHUB_SHA errored") break ;;
    esac
    sleep "$PAUZE"
  done
  sleep "$PAUZE"
fi

controleer
if [ ${#LEEG[@]} -gt 0 ]; then printf 'Leeg: %s\n' "${LEEG[@]}"
elif [ "${FORCEER:-}" = true ]; then echo "Niets leeg, maar herbouwen is gevraagd."
else echo "Alles in orde."; exit 0; fi

vorige="$(laatste_build .created_at)"
case "$(laatste_build .status)" in
  queued|building) liep=1; echo "Er loopt al een opbouw, die wachten we af." ;;
  *) liep=0; echo "Site opnieuw laten opbouwen."
     gh api -X POST "repos/$GITHUB_REPOSITORY/pages/builds" || exit 1 ;;
esac

# Wachten tot de opbouw klaar is (hoogstens 40 keer PAUZE).
for _ in $(seq 1 40); do
  sleep "$PAUZE"
  nu="$(laatste_build '.created_at + " " + .status')"
  case "$nu" in
    "$vorige "*) [ "$liep" = 1 ] && [[ "$nu" == *" built" ]] && break ;;   # de nieuwe opbouw is nog niet gestart
    *" built"|*" errored") break ;;
  esac
done
sleep "$PAUZE"

controleer
if [ ${#LEEG[@]} -eq 0 ]; then echo "Hersteld: alles is weer in orde."; exit 0; fi
printf 'Nog altijd leeg: %s\n' "${LEEG[@]}"
exit 1
