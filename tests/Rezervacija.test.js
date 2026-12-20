const Rezervacija = require("../models/Rezervacija");

describe("Validacija imena klijenta", () => {

    test("TC05 - Ispravno ime klijenta", () => {

        const rezervacija = new Rezervacija("Nikola");

        expect(rezervacija.proveriIme()).toBe(true);

    });

    test("TC06 - Prazno ime klijenta", () => {

        const rezervacija = new Rezervacija("");

        expect(rezervacija.proveriIme()).toBe(false);

    });

    test("TC07 - Ime sadrzi samo razmake", () => {

        const rezervacija = new Rezervacija("   ");

        expect(rezervacija.proveriIme()).toBe(false);

    });

    test("TC08 - Ime sadrzi samo jedan znak", () => {

        const rezervacija = new Rezervacija("N");

        expect(rezervacija.proveriIme()).toBe(false);

    });

    test("TC09 - Ime sadrzi tacno dva znaka", () => {

        const rezervacija = new Rezervacija("An");

        expect(rezervacija.proveriIme()).toBe(true);

    });

    test("TC10 - Jedan znak sa razmacima", () => {

        const rezervacija = new Rezervacija("  N  ");

        expect(rezervacija.proveriIme()).toBe(false);

    });

});

describe("Provera dostupnosti termina", () => {

    test("TC11 - Slobodan termin", () => {

        const rezervacija = new Rezervacija("Nikola", 12);

        const zauzeti = [9, 10, 11];

        expect(rezervacija.proveriTermin(zauzeti)).toBe(true);

    });

    test("TC12 - Zauzet termin", () => {

        const rezervacija = new Rezervacija("Nikola", 10);

        const zauzeti = [9, 10, 11];

        expect(rezervacija.proveriTermin(zauzeti)).toBe(false);

    });

    test("TC13 - Termin pre radnog vremena", () => {

        const rezervacija = new Rezervacija("Nikola", 8);

        const zauzeti = [];

        expect(rezervacija.proveriTermin(zauzeti)).toBe(false);

    });

    test("TC14 - Termin na kraju radnog vremena", () => {

        const rezervacija = new Rezervacija("Nikola", 17);

        const zauzeti = [];

        expect(rezervacija.proveriTermin(zauzeti)).toBe(false);

    });

    test("TC15 - Prvi dozvoljeni termin", () => {

        const rezervacija = new Rezervacija("Nikola", 9);

        const zauzeti = [10, 11];

        expect(rezervacija.proveriTermin(zauzeti)).toBe(true);

    });

    test("TC16 - Poslednji dozvoljeni termin", () => {

        const rezervacija = new Rezervacija("Nikola", 16);

        const zauzeti = [10, 11];

        expect(rezervacija.proveriTermin(zauzeti)).toBe(true);

    });

    test("TC17 - Nema prethodnih rezervacija", () => {

        const rezervacija = new Rezervacija("Nikola", 13);

        const zauzeti = [];

        expect(rezervacija.proveriTermin(zauzeti)).toBe(true);

    });

    test("TC18 - Termin nije pun sat", () => {

        const rezervacija = new Rezervacija("Nikola", 12.5);

        const zauzeti = [];

        expect(rezervacija.proveriTermin(zauzeti)).toBe(false);

    });

});