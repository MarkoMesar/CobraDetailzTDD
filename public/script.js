const forma = document.getElementById("formaRezervacije");

const ime = document.getElementById("ime");

const datum = document.getElementById("datum");

const sat = document.getElementById("sat");

const usluga = document.getElementById("usluga");

const vosak = document.getElementById("vosak");

const ukupnaCena = document.getElementById("ukupnaCena");

const dugmeZakazi = document.getElementById("dugmeZakazi");

const poruka = document.getElementById("poruka");

const tabela = document.getElementById("tabelaRezervacija");

const filterDatum = document.getElementById("filterDatum");

const cenovnik = document.getElementById("cenovnik");

const CENA_VOSKA = 500;

let usluge = [];

let slanjeUToku = false;

let terminiUcitani = false;

let brojZahtevaTermina = 0;

let brojZahtevaTabele = 0;

function danasnjiDatum() {

    const danas = new Date();

    const godina = danas.getFullYear();

    const mesec = String(
        danas.getMonth() + 1
    ).padStart(2, "0");

    const dan = String(
        danas.getDate()
    ).padStart(2, "0");

    return `${godina}-${mesec}-${dan}`;

}

function formatirajCenu(cena) {

    return Number(cena).toLocaleString("sr-RS") + " RSD";

}

function prikaziPoruku(tekst, tip) {

    poruka.textContent = tekst;

    poruka.className = "poruka " + tip;

}

function ukloniPoruku() {

    poruka.textContent = "";

    poruka.className = "poruka";

}

async function posaljiZahtev(url, opcije = {}) {

    const odgovor = await fetch(url, opcije);

    const podaci = await odgovor.json();

    if (!odgovor.ok) {

        throw new Error(
            podaci.poruka || "Doslo je do greske."
        );

    }

    return podaci;

}

async function ucitajUsluge() {

    usluge = await posaljiZahtev("/api/usluge");

    usluga.innerHTML = "";

    cenovnik.innerHTML = "";

    const pocetnaOpcija = document.createElement("option");

    pocetnaOpcija.value = "";

    pocetnaOpcija.textContent = "Izaberite uslugu";

    usluga.appendChild(pocetnaOpcija);

    usluge.forEach(u => {

        const opcija = document.createElement("option");

        opcija.value = u.id;

        opcija.textContent =
            u.naziv + " - " + formatirajCenu(u.cena);

        usluga.appendChild(opcija);

        const stavka = document.createElement("div");

        stavka.className = "stavka";

        const naziv = document.createElement("span");

        naziv.textContent = u.naziv;

        const cena = document.createElement("strong");

        cena.textContent = formatirajCenu(u.cena);

        stavka.appendChild(naziv);

        stavka.appendChild(cena);

        cenovnik.appendChild(stavka);

    });

}

function izracunajCenu() {

    const id = Number(usluga.value);

    const izabrana = usluge.find(u => u.id === id);

    if (!izabrana) {

        ukupnaCena.textContent = "0 RSD";

        return;

    }

    let cena = Number(izabrana.cena);

    if (vosak.checked) {

        cena = cena + CENA_VOSKA;

    }

    ukupnaCena.textContent = formatirajCenu(cena);

}

function porukaUTabeli(tekst) {

    tabela.innerHTML = "";

    const red = document.createElement("tr");

    const celija = document.createElement("td");

    celija.colSpan = 6;

    celija.className = "prazna-tabela";

    celija.textContent = tekst;

    red.appendChild(celija);

    tabela.appendChild(red);

}

function dodajCeliju(red, vrednost) {

    const celija = document.createElement("td");

    celija.textContent = vrednost;

    red.appendChild(celija);

}

async function ucitajRezervacije() {

    const zahtev = ++brojZahtevaTabele;

    const izabraniDatum = filterDatum.value;

    if (!izabraniDatum) {

        porukaUTabeli("Izaberite datum.");

        return;

    }

    try {

        const rezervacije = await posaljiZahtev(
            "/api/rezervacije?datum=" + izabraniDatum
        );

        if (zahtev !== brojZahtevaTabele) {
            return;
        }

        tabela.innerHTML = "";

        if (rezervacije.length === 0) {

            porukaUTabeli(
                "Nema rezervacija za izabrani datum."
            );

            return;

        }

        rezervacije.forEach(r => {

            const red = document.createElement("tr");

            const vreme =
                String(r.sat).padStart(2, "0") + ":00";

            dodajCeliju(red, vreme);

            dodajCeliju(red, r.ime);

            dodajCeliju(red, r.naziv);

            dodajCeliju(red, r.vosak ? "Da" : "Ne");

            dodajCeliju(
                red,
                formatirajCenu(r.ukupna_cena)
            );

            const akcija = document.createElement("td");

            const dugme = document.createElement("button");

            dugme.type = "button";

            dugme.textContent = "Otkaži";

            dugme.className = "btn-delete";

            dugme.addEventListener("click", () => {

                obrisiRezervaciju(r.id, r.ime, dugme);

            });

            akcija.appendChild(dugme);

            red.appendChild(akcija);

            tabela.appendChild(red);

        });

    } catch (greska) {

        if (zahtev !== brojZahtevaTabele) {
            return;
        }

        porukaUTabeli(
            "Greška prilikom učitavanja rezervacija."
        );

    }

}

async function ucitajTermine() {

    const zahtev = ++brojZahtevaTermina;

    terminiUcitani = false;

    dugmeZakazi.disabled = true;

    sat.disabled = true;

    sat.value = "";

    if (!datum.value) {
        return;
    }

    try {

        const rezervacije = await posaljiZahtev(
            "/api/rezervacije?datum=" + datum.value
        );

        if (zahtev !== brojZahtevaTermina) {
            return;
        }

        const zauzeti = rezervacije.map(r => r.sat);

        let slobodni = 0;

        for (let i = 1; i < sat.options.length; i++) {

            const opcija = sat.options[i];

            const vreme = Number(opcija.value);

            const oznaka =
                String(vreme).padStart(2, "0") + ":00";

            if (zauzeti.includes(vreme)) {

                opcija.disabled = true;

                opcija.textContent =
                    oznaka + " - Zauzeto";

            } else {

                opcija.disabled = false;

                opcija.textContent = oznaka;

                slobodni++;

            }

        }

        terminiUcitani = slobodni > 0;

        sat.disabled = !terminiUcitani;

        dugmeZakazi.disabled =
            slanjeUToku ||
            !terminiUcitani ||
            usluge.length === 0;

        if (slobodni === 0) {

            prikaziPoruku(
                "Svi termini za izabrani datum su zauzeti.",
                "greska"
            );

        }

    } catch (greska) {

        if (zahtev !== brojZahtevaTermina) {
            return;
        }

        prikaziPoruku(
            "Greška prilikom učitavanja termina.",
            "greska"
        );

    }

}

async function dodajRezervaciju(event) {

    event.preventDefault();

    if (slanjeUToku || !terminiUcitani) {
        return;
    }

    ukloniPoruku();

    const imeKlijenta = ime.value.trim();

    const izabraniDatum = datum.value;

    const izabraniSat = Number(sat.value);

    const izabranaUsluga = Number(usluga.value);

    if (imeKlijenta.length < 2) {

        prikaziPoruku(
            "Ime mora sadržati najmanje dva znaka.",
            "greska"
        );

        return;

    }

    if (!izabraniDatum ||
        izabraniDatum < danasnjiDatum()) {

        prikaziPoruku(
            "Izaberite ispravan datum.",
            "greska"
        );

        return;

    }

    if (!izabraniSat || !izabranaUsluga) {

        prikaziPoruku(
            "Izaberite termin i uslugu.",
            "greska"
        );

        return;

    }

    const podaci = {

        ime: imeKlijenta,

        datum: izabraniDatum,

        sat: izabraniSat,

        usluga_id: izabranaUsluga,

        vosak: vosak.checked

    };

    slanjeUToku = true;

    dugmeZakazi.disabled = true;

    dugmeZakazi.textContent = "Čuvanje...";

    try {

        const rezultat = await posaljiZahtev(
            "/api/rezervacije",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(podaci)
            }
        );

        prikaziPoruku(

            "Rezervacija je uspešno sačuvana. Cena: " +
            formatirajCenu(rezultat.ukupna_cena),

            "uspeh"

        );

        forma.reset();

        datum.value = izabraniDatum;

        filterDatum.value = izabraniDatum;

        ukupnaCena.textContent = "0 RSD";

        await ucitajRezervacije();

        await ucitajTermine();

    } catch (greska) {

        prikaziPoruku(greska.message, "greska");

        await ucitajTermine();

    } finally {

        slanjeUToku = false;

        dugmeZakazi.textContent = "Zakaži termin";

        dugmeZakazi.disabled =
            !terminiUcitani ||
            usluge.length === 0;

    }

}

async function obrisiRezervaciju(id, imeKlijenta, dugme) {

    const potvrda = confirm(
        "Da li želite da otkažete rezervaciju za klijenta " +
        imeKlijenta + "?"
    );

    if (!potvrda) {
        return;
    }

    dugme.disabled = true;

    try {

        await posaljiZahtev(
            "/api/rezervacije/" + id,
            {
                method: "DELETE"
            }
        );

        prikaziPoruku(
            "Rezervacija je uspešno otkazana.",
            "uspeh"
        );

        await ucitajRezervacije();

        await ucitajTermine();

    } catch (greska) {

        prikaziPoruku(greska.message, "greska");

        dugme.disabled = false;

    }

}

usluga.addEventListener("change", izracunajCenu);

vosak.addEventListener("change", izracunajCenu);

datum.addEventListener("change", () => {

    ukloniPoruku();

    filterDatum.value = datum.value;

    ucitajTermine();

    ucitajRezervacije();

});

filterDatum.addEventListener(
    "change",
    ucitajRezervacije
);

forma.addEventListener(
    "submit",
    dodajRezervaciju
);

async function pokreniAplikaciju() {

    const danas = danasnjiDatum();

    datum.value = danas;

    datum.min = danas;

    filterDatum.value = danas;

    dugmeZakazi.disabled = true;

    try {

        await ucitajUsluge();

        await ucitajTermine();

        await ucitajRezervacije();

    } catch (greska) {

        prikaziPoruku(
            "Greška pri povezivanju sa serverom.",
            "greska"
        );

    }

}

pokreniAplikaciju();