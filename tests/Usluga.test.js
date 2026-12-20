const Usluga = require("../models/Usluga");

test("TC01 - Cena bez voska", () => {
    const usluga = new Usluga(1, "Pranje", 1200);

    expect(usluga.izracunajCenu(false)).toBe(1200);
});

test("TC02 - Cena sa voskom", () => {
    const usluga = new Usluga(1, "Pranje", 1200);

    expect(usluga.izracunajCenu(true)).toBe(1700);
});

test("TC03 - Neispravna cena", () => {
    const usluga = new Usluga(1, "Pranje", 0);

    expect(() => usluga.izracunajCenu(false))
        .toThrow("Neispravna cena");
});

test("TC04 - Minimalna pozitivna cena", () => {
    const usluga = new Usluga(1, "Pranje", 1);

    expect(usluga.izracunajCenu(false)).toBe(1);
});