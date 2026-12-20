const mysql = require("mysql2/promise");
const Baza = require("../models/Baza");

let konekcija;
let baza;

const datum = "2030-01-10";

const rezervacija = {
    ime: "Nikola",
    datum: datum,
    sat: 10,
    usluga_id: 1,
    vosak: false,
    ukupna_cena: 1200
};

beforeAll(async () => {

    konekcija = await mysql.createConnection({
        host: "127.0.0.1",
        user: "root",
        password: "",
        database: "cobradetailz_test",
        dateStrings: true
    });

    baza = new Baza(konekcija);

});

beforeEach(async () => {

    await konekcija.beginTransaction();

});

afterEach(async () => {

    await konekcija.rollback();

});

afterAll(async () => {

    if (konekcija) {
        await konekcija.end();
    }

});

describe("Integraciono testiranje baze podataka", () => {

    test("TC19 - Prikaz dostupnih usluga", async () => {

        const usluge = await baza.prikaziUsluge();

        expect(usluge).toHaveLength(2);

        expect(usluge[0].naziv).toBe("Pranje automobila");

        expect(usluge[0].cena).toBe(1200);

        expect(usluge[1].naziv).toBe("Poliranje automobila");

        expect(usluge[1].cena).toBe(3000);

    });

    test("TC20 - Dodavanje rezervacije", async () => {

        const id = await baza.dodajRezervaciju(rezervacija);

        expect(id).toBeGreaterThan(0);

        const [redovi] = await konekcija.execute(
            "SELECT * FROM rezervacije WHERE id = ?",
            [id]
        );

        expect(redovi).toHaveLength(1);

        expect(redovi[0].ime).toBe("Nikola");

        expect(redovi[0].sat).toBe(10);

        expect(redovi[0].ukupna_cena).toBe(1200);

    });

    test("TC21 - Pregled rezervacija", async () => {

        await baza.dodajRezervaciju(rezervacija);

        await baza.dodajRezervaciju({
            ...rezervacija,
            ime: "Marko",
            sat: 12
        });

        const rezultat = await baza.prikaziRezervacije(datum);

        expect(rezultat).toHaveLength(2);

        expect(rezultat[0].ime).toBe("Nikola");

        expect(rezultat[1].ime).toBe("Marko");

    });

    test("TC22 - Brisanje rezervacije", async () => {

        const id = await baza.dodajRezervaciju(rezervacija);

        const obrisano = await baza.obrisiRezervaciju(id);

        expect(obrisano).toBe(1);

        const [redovi] = await konekcija.execute(
            "SELECT * FROM rezervacije WHERE id = ?",
            [id]
        );

        expect(redovi).toHaveLength(0);

    });

    test("TC23 - Sprečavanje duplog termina", async () => {

        await baza.dodajRezervaciju(rezervacija);

        await expect(

            baza.dodajRezervaciju({
                ...rezervacija,
                ime: "Petar"
            })

        ).rejects.toMatchObject({
            code: "ER_DUP_ENTRY"
        });

    });

    test("TC24 - Pregled rezervacija po datumu", async () => {

        await baza.dodajRezervaciju(rezervacija);

        await baza.dodajRezervaciju({
            ...rezervacija,
            ime: "Jovan",
            datum: "2030-01-11"
        });

        const rezultat = await baza.prikaziRezervacije(datum);

        expect(rezultat).toHaveLength(1);

        expect(rezultat[0].ime).toBe("Nikola");

        expect(rezultat[0].datum).toBe(datum);

    });

});