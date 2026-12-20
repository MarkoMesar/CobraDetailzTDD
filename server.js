const express = require("express");
const path = require("path");

const Baza = require("./models/Baza");
const Usluga = require("./models/Usluga");
const Rezervacija = require("./models/Rezervacija");

function ispravanDatum(datum) {

    if (typeof datum !== "string") {
        return false;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(datum)) {
        return false;
    }

    const [godina, mesec, dan] =
        datum.split("-").map(Number);

    const izabraniDatum = new Date(
        godina,
        mesec - 1,
        dan
    );

    if (
        izabraniDatum.getFullYear() !== godina ||
        izabraniDatum.getMonth() !== mesec - 1 ||
        izabraniDatum.getDate() !== dan
    ) {
        return false;
    }

    const danas = new Date();

    danas.setHours(0, 0, 0, 0);

    return izabraniDatum >= danas;

}

function obradiZahtev(funkcija) {

    return (req, res, next) => {

        Promise.resolve(funkcija(req, res))
            .catch(next);

    };

}

function kreirajAplikaciju(konekcija) {

    const app = express();

    const baza = new Baza(konekcija);

    app.use(express.json());

    app.use(express.static(
        path.join(__dirname, "public")
    ));

    

    app.get("/api/usluge", obradiZahtev(async (req, res) => {

        const usluge = await baza.prikaziUsluge();

        res.status(200).json(usluge);

    }));

    

    app.get("/api/rezervacije", obradiZahtev(async (req, res) => {

        const datum = req.query.datum;

        if (!datum) {

            return res.status(400).json({
                poruka: "Datum je obavezan."
            });

        }

        const rezervacije =
            await baza.prikaziRezervacije(datum);

        res.status(200).json(rezervacije);

    }));

    

    app.post("/api/rezervacije", obradiZahtev(async (req, res) => {

        const {
            ime,
            datum,
            sat,
            usluga_id,
            vosak
        } = req.body || {};

        if (typeof ime !== "string" || ime.trim().length > 50) {

    return res.status(400).json({
        poruka: "Ime mora sadržati najviše 50 znakova."
    });

}

if (!ispravanDatum(datum)) {

    return res.status(400).json({
        poruka: "Izaberite ispravan datum rezervacije."
    });

}

        const rezervacija = new Rezervacija(ime, sat);

        if (!rezervacija.proveriIme()) {

            return res.status(400).json({
                poruka: "Neispravno ime klijenta."
            });

        }

        if (!rezervacija.proveriRadnoVreme()) {

            return res.status(400).json({
                poruka: "Termin je van radnog vremena."
            });

        }

        const postojece =
            await baza.prikaziRezervacije(datum);

        const zauzeti = postojece.map(r => r.sat);

        if (!rezervacija.proveriTermin(zauzeti)) {

            return res.status(409).json({
                poruka: "Termin je vec zauzet."
            });

        }

        const usluge = await baza.prikaziUsluge();

        const izabrana = usluge.find(
            u => u.id === usluga_id
        );

        if (!izabrana) {

            return res.status(400).json({
                poruka: "Usluga ne postoji."
            });

        }

        const usluga = new Usluga(
            izabrana.id,
            izabrana.naziv,
            izabrana.cena
        );

        const ukupnaCena =
            usluga.izracunajCenu(vosak === true);

        const id = await baza.dodajRezervaciju({

            ime: ime.trim(),
            datum: datum,
            sat: sat,
            usluga_id: usluga_id,
            vosak: vosak === true,
            ukupna_cena: ukupnaCena

        });

        res.status(201).json({

            poruka: "Rezervacija je uspesno sacuvana.",
            id: id,
            ukupna_cena: ukupnaCena

        });

    }));

    

    app.delete("/api/rezervacije/:id", obradiZahtev(async (req, res) => {

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {

            return res.status(400).json({
                poruka: "Neispravan ID."
            });

        }

        const obrisano = await baza.obrisiRezervaciju(id);

        if (obrisano === 0) {

            return res.status(404).json({
                poruka: "Rezervacija ne postoji."
            });

        }

        res.status(200).json({
            poruka: "Rezervacija je uspesno obrisana."
        });

    }));

    

    app.use((greska, req, res, next) => {

        if (greska.code === "ER_DUP_ENTRY") {

            return res.status(409).json({
                poruka: "Termin je vec zauzet."
            });

        }

        if (greska.status === 400) {

            return res.status(400).json({
                poruka: "Neispravni podaci."
            });

        }

        console.error(greska.message);

        res.status(500).json({
            poruka: "Doslo je do greske na serveru."
        });

    });

    return app;

}

module.exports = kreirajAplikaciju;