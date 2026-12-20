const CENA_VOSKA = 500;

class Usluga {

    constructor(id, naziv, cena) {
        this.id = id;
        this.naziv = naziv;
        this.cena = cena;
    }

    izracunajCenu(vosak) {

        if (this.cena <= 0) {
            throw new Error("Neispravna cena");
        }

        return this.cena + (vosak === true ? CENA_VOSKA : 0);
    }
}

module.exports = Usluga;