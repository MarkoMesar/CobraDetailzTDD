const request = require("supertest");
const mysql = require("mysql2/promise");
const kreirajAplikaciju = require("../server");

let konekcija;
let app;

const datum = "2030-01-10";

const rezervacija = {
    ime: "Nikola",
    datum: datum,
    sat: 10,
    usluga_id: 1,
    vosak: false
};

beforeAll(async () => {

    konekcija = await mysql.createConnection({
        host: "127.0.0.1",
        user: "root",
        password: "",
        database: "cobradetailz_test",
        dateStrings: true
    });

    app = kreirajAplikaciju(konekcija);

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

describe("Testiranje serverskog API-ja", () => {

    test("TC25 - Prikaz dostupnih usluga", async () => {

        const odgovor = await request(app)
            .get("/api/usluge");

        expect(odgovor.status).toBe(200);

        expect(odgovor.body).toHaveLength(2);

    });

    test("TC26 - Uspesno zakazivanje termina", async () => {

        const odgovor = await request(app)
            .post("/api/rezervacije")
            .send(rezervacija);

        expect(odgovor.status).toBe(201);

        expect(odgovor.body.id).toBeGreaterThan(0);

        expect(odgovor.body.ukupna_cena).toBe(1200);

    });

    test("TC27 - Neispravno ime klijenta", async () => {

        const odgovor = await request(app)
            .post("/api/rezervacije")
            .send({
                ...rezervacija,
                ime: ""
            });

        expect(odgovor.status).toBe(400);

    });

    test("TC28 - Termin van radnog vremena", async () => {

        const odgovor = await request(app)
            .post("/api/rezervacije")
            .send({
                ...rezervacija,
                sat: 20
            });

        expect(odgovor.status).toBe(400);

    });

    test("TC29 - Zauzet termin", async () => {

        await request(app)
            .post("/api/rezervacije")
            .send(rezervacija)
            .expect(201);

        const odgovor = await request(app)
            .post("/api/rezervacije")
            .send({
                ...rezervacija,
                ime: "Marko"
            });

        expect(odgovor.status).toBe(409);

    });

    test("TC30 - Pregled rezervacija", async () => {

        await request(app)
            .post("/api/rezervacije")
            .send(rezervacija)
            .expect(201);

        const odgovor = await request(app)
            .get("/api/rezervacije")
            .query({ datum: datum });

        expect(odgovor.status).toBe(200);

        expect(odgovor.body).toHaveLength(1);

        expect(odgovor.body[0].ime).toBe("Nikola");

    });

    test("TC31 - Brisanje rezervacije", async () => {

        const upis = await request(app)
            .post("/api/rezervacije")
            .send(rezervacija)
            .expect(201);

        const id = upis.body.id;

        const odgovor = await request(app)
            .delete("/api/rezervacije/" + id);

        expect(odgovor.status).toBe(200);

        const pregled = await request(app)
            .get("/api/rezervacije")
            .query({ datum: datum });

        expect(pregled.status).toBe(200);

        expect(pregled.body).toHaveLength(0);

    });

    test("TC32 - Obracun cene sa voskom", async () => {

        const odgovor = await request(app)
            .post("/api/rezervacije")
            .send({
                ...rezervacija,
                vosak: true
            });

        expect(odgovor.status).toBe(201);

        expect(odgovor.body.ukupna_cena).toBe(1700);

    });
        test("TC33 - Rezervacija za prosli datum", async () => {

        const odgovor = await request(app)
            .post("/api/rezervacije")
            .send({
                ...rezervacija,
                datum: "2020-01-01"
            });

        expect(odgovor.status).toBe(400);

    });

    test("TC34 - Predugacko ime klijenta", async () => {

        const odgovor = await request(app)
            .post("/api/rezervacije")
            .send({
                ...rezervacija,
                ime: "A".repeat(51)
            });

        expect(odgovor.status).toBe(400);

    });

    test("TC35 - Nepostojeci datum", async () => {

        const odgovor = await request(app)
            .post("/api/rezervacije")
            .send({
                ...rezervacija,
                datum: "2030-02-31"
            });

        expect(odgovor.status).toBe(400);

    });

});